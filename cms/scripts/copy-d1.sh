#!/usr/bin/env bash
# Moves the CMS's content from one D1 database to another: schema, rows and Payload's migration
# records. Used by master.yml while the CMS's database moves to Western Europe
# (infra/src/database.ts). Run in cms/.
#
#   scripts/copy-d1.sh copy <from> <to> <to's ID> [--local]
#     Before the Worker deploy. Skips if the live CMS Worker already uses <to>. Otherwise copies
#     <from> into <to> afresh, emptying <to> first if an earlier copy never finished, and checks
#     every table's row count matches. Its last step records in <to> that it's been handed to a
#     deploy, before the Worker can switch to it. From then on <to> may hold edits made nowhere else,
#     so if the Worker isn't using it a later copy stops for a person to check, never empties it.
#
#   scripts/copy-d1.sh check <from> <to> [--local]
#     After the Worker deploy. Fails if a row of <from> was edited after the copy started and <to>
#     doesn't have that edit (one saved in the old database before the switch), naming the rows to
#     redo. Deletions in that time can't be detected.
#
# Remote runs need CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. With <from> and <to> the same
# (rolled back, infra/src/config.ts), both do nothing.
set -euo pipefail

usage="Usage: copy-d1.sh copy <from> <to> <to's ID> [--local] | check <from> <to> [--local]"
command=${1:?$usage}
from=${2:?$usage}
to=${3:?$usage}
worker=portfolio-cms

# Tables to copy: not SQLite's or Cloudflare's own
tables_sql="select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '_cf_%' order by name"
# Written into <to> by `copy` once it's complete, before the deploy that switches the Worker to it.
# A database with it may have been the CMS's, so `copy` never empties it
handed_over_table=cms_database_handed_over
# Tables with edit times. Not SQLite's or Cloudflare's own: D1 won't let them be inspected
edited_tables_sql="select m.name from sqlite_master m where m.type = 'table' and m.name not like 'sqlite_%' and m.name not like '_cf_%' and exists (select 1 from pragma_table_info(m.name) where name = 'updated_at') order by m.name"

main() {
  if [[ $from == "$to" ]]; then
    echo "The CMS uses $from; nothing to copy or check."
    return
  fi
  case $command in
    copy)
      to_id=${4:?$usage}
      where=${5:---remote}
      copy
      ;;
    check)
      where=${4:---remote}
      check
      ;;
    *)
      echo "$usage" >&2
      return 1
      ;;
  esac
}

copy() {
  if [[ $where == --remote ]]; then
    # Assigned first, so a failed lookup stops the script (set -e) rather than reading as "not
    # switched", which would empty <to>
    local live
    live=$(live_database_id)
    if [[ -z $live ]]; then
      echo "Couldn't tell which database the CMS Worker uses; stopping." >&2
      return 1
    fi
    if [[ $live == "$to_id" ]]; then
      echo "The CMS Worker already uses $to; nothing to copy."
      return
    fi
  fi

  local existing
  existing=$(query "$to" "$tables_sql")
  if [[ $existing == *"\"$handed_over_table\""* ]]; then
    # A finished copy the Worker isn't using: either the deploy after it failed (never used), or
    # the CMS used it and was rolled back (may hold edits). This can't tell which
    echo "$to holds a finished copy that was handed to a deploy, but the CMS uses $from. Either that" >&2
    echo "deploy failed before switching, or the CMS used $to and was rolled back, so $to may hold" >&2
    echo "edits $from doesn't. Stopping rather than replace it. Check the CMS Worker's deployments in" >&2
    echo "Cloudflare and move any edits across by hand, then drop $handed_over_table from $to to let" >&2
    echo "this copy $from into it again." >&2
    return 1
  fi
  if [[ $existing != "[]" ]]; then
    # An earlier copy that stopped before finishing, so no deploy used it
    echo "Emptying $to (an unfinished earlier copy)..."
    local drop_sql="" drop_order
    # Assigned first, so a failure stops the script (set -e), which a for loop over $(...) wouldn't
    drop_order=$(dependency_order "$to" "$existing" children-first)
    for table in $drop_order; do
      drop_sql+="drop table \"$table\"; "
    done
    query "$to" "$drop_sql" >/dev/null
  fi

  # Not local: the EXIT trap runs after this function returns
  dumps=$(mktemp -d -t d1-copy.XXXXXX)
  trap 'rm -rf "$dumps"' EXIT
  # Edits to <from> after this may not be in the copy (`check` looks for them). A minute early, in
  # case the CMS's clock and this machine's differ: `check` compares rows, so that's harmless
  local copied_from
  copied_from=$(node -e 'console.log(new Date(Date.now() - 60_000).toISOString())')

  # The schema first, then each table's rows, tables that others reference before those that
  # reference them. D1's remote import checks foreign keys statement by statement (it ignores the
  # export's PRAGMA defer_foreign_keys), so rows must never arrive before the rows they reference.
  # The PRAGMA is removed here too, so a local run is as strict as a remote one
  local tables table
  tables=$(query "$from" "$tables_sql")
  echo "Copying the schema..."
  export_from --no-data --output "$dumps/schema.sql"
  pnpm exec wrangler d1 execute "$to" "$where" --file "$dumps/schema.sql" --yes >/dev/null
  local fill_order
  fill_order=$(dependency_order "$from" "$tables" parents-first)
  for table in $fill_order; do
    echo "Copying $table..."
    export_from --no-schema --table "$table" --output "$dumps/$table.raw.sql"
    grep -v '^PRAGMA defer_foreign_keys' "$dumps/$table.raw.sql" >"$dumps/$table.sql" || true
    # An empty table exports no statements, and D1 rejects an empty file
    if [[ -s $dumps/$table.sql ]]; then
      pnpm exec wrangler d1 execute "$to" "$where" --file "$dumps/$table.sql" --yes >/dev/null
    fi
  done

  # Every table should have the same number of rows in both
  local expected actual
  expected=$(query "$from" "$(row_counts_sql "$tables")")
  actual=$(query "$to" "$(row_counts_sql "$tables")")
  if [[ $expected != "$actual" ]]; then
    echo "Row counts differ after the copy." >&2
    echo "  $from: $expected" >&2
    echo "  $to: $actual" >&2
    return 1
  fi
  echo "Copied $(json_length "$tables") tables from $from to $to; every table's row count matches."

  # Last, and before the deploy can switch the Worker: from here on <to> may get edits
  query "$to" "create table $handed_over_table (copied_from text not null); insert into $handed_over_table values ('$copied_from')" >/dev/null
}

check() {
  local copied_from tables
  copied_from=$(query "$to" "select copied_from from $handed_over_table" | node -e '
    let text = "";
    process.stdin.on("data", (chunk) => (text += chunk)).on("end", () => console.log(JSON.parse(text)[0].copied_from));
  ')
  # Tables with edit times in both databases: one a later migration added exists only in <to>, and
  # <from> can't have edits to it
  tables=$(node -e '
    const names = (json) => JSON.parse(json).map((row) => row.name);
    const inFrom = names(process.argv[2]);
    console.log(names(process.argv[1]).filter((t) => inFrom.includes(t)).join(" "));
  ' "$(query "$to" "$edited_tables_sql")" "$(query "$from" "$edited_tables_sql")")

  # Every row of <from> edited since the copy started should be in <to> as it is in <from>, or
  # edited since. Row by row, so a later edit to another row of the same table can't hide one
  local table changed missed=()
  for table in $tables; do
    changed=$(query "$from" "select id, updated_at from \"$table\" where updated_at > '$copied_from'")
    [[ $changed == "[]" ]] && continue
    local ids
    ids=$(node -e 'console.log(JSON.parse(process.argv[1]).map((row) => row.id).join(", "))' "$changed")
    # Plain assignments, not a process substitution, so a failed query stops the check (set -e)
    local copied flagged row
    copied=$(query "$to" "select id, updated_at from \"$table\" where id in ($ids)")
    # shellcheck disable=SC2016 # JavaScript, not shell, expansions
    flagged=$(node -e '
      const [table, changed, copied] = [process.argv[1], JSON.parse(process.argv[2]), JSON.parse(process.argv[3])];
      for (const row of changed) {
        const copy = copied.find((other) => other.id === row.id);
        if (!copy || copy.updated_at < row.updated_at) console.log(`${table} ${row.id} (edited ${row.updated_at})`);
      }
    ' "$table" "$changed" "$copied")
    while IFS= read -r row; do
      [[ -n $row ]] && missed+=("$row")
    done <<<"$flagged"
  done

  if [[ ${#missed[@]} -gt 0 ]]; then
    echo "Edits were saved in $from after the copy, so the CMS doesn't have them:" >&2
    printf '  %s\n' "${missed[@]}" >&2
    echo "Make them again in the CMS admin. $from still has them for reference. (Deletions made" >&2
    echo "in that time can't be detected.)" >&2
    return 1
  fi
  echo "No edits were saved in $from after the copy (deletions can't be detected)."
}

# The ID of the D1 database the deployed CMS Worker binds, or nothing if it binds none
live_database_id() {
  curl -fsS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
    "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/scripts/$worker/settings" |
    node -e '
      let text = "";
      process.stdin.on("data", (chunk) => (text += chunk)).on("end", () => {
        const bindings = JSON.parse(text).result.bindings ?? [];
        console.log(bindings.find((binding) => binding.type === "d1")?.id ?? "");
      });
    '
}

# Runs SQL and prints the last statement's rows as JSON; fails if D1 returns an error
query() {
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  pnpm exec wrangler d1 execute "$1" "$where" --json --command "$2" | node -e '
    let text = "";
    process.stdin.on("data", (chunk) => (text += chunk)).on("end", () => {
      const output = JSON.parse(text);
      if (!Array.isArray(output)) {
        console.error(`D1 query failed: ${JSON.stringify(output)}`);
        process.exit(1);
      }
      console.log(JSON.stringify(output.at(-1).results));
    });
  '
}

# Payload names tables in snake_case, so the SQL below needs no escaping

# `wrangler d1 export` from <from>, quietly: at warn level and without a log file, so wrangler
# doesn't write the export's download link (which needs no credentials) into the deploy log or onto
# the runner's disk
export_from() {
  WRANGLER_LOG=warn WRANGLER_WRITE_LOGS=false pnpm exec wrangler d1 export "$from" "$where" "$@"
}

# Prints a database's tables (query's JSON list), one per line, ordered by foreign keys:
# children-first (tables that reference others before the tables they reference) to drop them, or
# parents-first to fill them
dependency_order() {
  local references
  references=$(query "$1" "select m.name as name, f.\"table\" as parent from sqlite_master m join pragma_foreign_key_list(m.name) f where m.type = 'table' and m.name not like 'sqlite_%' and m.name not like '_cf_%'")
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  node -e '
    let remaining = JSON.parse(process.argv[1]).map((row) => row.name);
    const references = JSON.parse(process.argv[2]).filter((r) => r.name !== r.parent);
    const order = [];
    while (remaining.length > 0) {
      const leaves = remaining.filter(
        (table) => !references.some((r) => r.parent === table && remaining.includes(r.name)),
      );
      if (leaves.length === 0) throw new Error(`Circular references between ${remaining}`);
      order.push(...leaves);
      remaining = remaining.filter((table) => !leaves.includes(table));
    }
    if (process.argv[3] === "parents-first") order.reverse();
    console.log(order.join("\n"));
  ' "$2" "$references" "$3"
}

# One row with a column per table. Subqueries, not UNION ALL: D1 limits how many SELECTs one
# compound query may have
row_counts_sql() {
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  node -e '
    const tables = JSON.parse(process.argv[1]).map((row) => row.name);
    console.log(`select ${tables.map((t) => `(select count(*) from "${t}") as "${t}"`).join(", ")}`);
  ' "$1"
}

json_length() {
  node -e 'console.log(JSON.parse(process.argv[1]).length)' "$1"
}

main "$@"
