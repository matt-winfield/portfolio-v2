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
#     After the Worker deploy. Fails if <from> has an edit newer than anything in <to>: one saved in
#     the old database between the copy and the switch, which needs making again.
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
    local references
    references=$(query "$to" "select m.name as name, f.\"table\" as parent from sqlite_master m join pragma_foreign_key_list(m.name) f where m.type = 'table'")
    query "$to" "$(drop_tables_sql "$existing" "$references")" >/dev/null
  fi

  # Schema and rows separately: a single export puts each table's rows straight after it, so rows
  # that reference a later table (articles' images, in media) fail to import. Not local: the EXIT
  # trap runs after this function returns
  schema=$(mktemp -t d1-schema.XXXXXX)
  rows=$(mktemp -t d1-rows.XXXXXX)
  trap 'rm -f "$schema" "$rows"' EXIT
  echo "Exporting $from..."
  # At warn level, so wrangler doesn't print the export's download link (which needs no
  # credentials) into the deploy log
  WRANGLER_LOG=warn pnpm exec wrangler d1 export "$from" "$where" --no-data --output "$schema"
  WRANGLER_LOG=warn pnpm exec wrangler d1 export "$from" "$where" --no-schema --output "$rows"
  echo "Importing into $to..."
  pnpm exec wrangler d1 execute "$to" "$where" --file "$schema" --yes >/dev/null
  pnpm exec wrangler d1 execute "$to" "$where" --file "$rows" --yes >/dev/null

  # Every table should have the same number of rows in both
  local tables expected actual
  tables=$(query "$from" "$tables_sql")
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
  query "$to" "create table $handed_over_table (at text not null); insert into $handed_over_table values (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))" >/dev/null
}

check() {
  local tables newest_from newest_to missed
  # Tables with edit times in both databases: one a later migration added exists only in <to>, and
  # <from> can't have edits to it
  tables=$(node -e '
    const names = (json) => JSON.parse(json).map((row) => row.name);
    const inFrom = names(process.argv[2]);
    console.log(JSON.stringify(names(process.argv[1]).filter((t) => inFrom.includes(t)).map((name) => ({ name }))));
  ' "$(query "$to" "$edited_tables_sql")" "$(query "$from" "$edited_tables_sql")")
  newest_from=$(query "$from" "$(newest_edits_sql "$tables")")
  newest_to=$(query "$to" "$(newest_edits_sql "$tables")")
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  missed=$(node -e '
    const [from, to] = [JSON.parse(process.argv[1])[0], JSON.parse(process.argv[2])[0]];
    const missed = Object.keys(from).filter((table) => (from[table] ?? "") > (to[table] ?? ""));
    console.log(missed.map((table) => `${table} (last edited ${from[table]})`).join(", "));
  ' "$newest_from" "$newest_to")
  if [[ -n $missed ]]; then
    echo "Edits were saved in $from after the copy, so the CMS doesn't have them: $missed." >&2
    echo "Make them again in the CMS admin. $from still has them for reference." >&2
    return 1
  fi
  echo "No edits were saved in $from after the copy."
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

# Drops tables that reference others before the tables they reference: D1 keeps foreign keys on,
# so dropping a parent first fails
drop_tables_sql() {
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
    console.log(order.map((t) => `drop table "${t}";`).join(" "));
  ' "$1" "$2"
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

newest_edits_sql() {
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  node -e '
    const tables = JSON.parse(process.argv[1]).map((row) => row.name);
    console.log(`select ${tables.map((t) => `(select max(updated_at) from "${t}") as "${t}"`).join(", ")}`);
  ' "$1"
}

json_length() {
  node -e 'console.log(JSON.parse(process.argv[1]).length)' "$1"
}

main "$@"
