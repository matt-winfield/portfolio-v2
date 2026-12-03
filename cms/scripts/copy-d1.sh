#!/usr/bin/env bash
# Copies every table from one D1 database into a new, empty one: schema, content and Payload's
# migration records. Used once by master.yml when the CMS's database moved to Western Europe
# (infra/src/database.ts); later deploys find the copy done and skip it.
#
#   scripts/copy-d1.sh <from> <to> [--local]    (run in cms/; remote needs Cloudflare credentials)
#
# Safe to rerun: it does nothing if <to> already has Payload's tables, and stops if <to> holds
# anything else rather than mix two databases.
set -euo pipefail

from=${1:?Usage: copy-d1.sh <from> <to> [--local]}
to=${2:?Usage: copy-d1.sh <from> <to> [--local]}
where=${3:---remote}

# Tables to copy: not SQLite's or Cloudflare's own
tables_sql="select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '_cf_%' order by name"

main() {
  local existing
  existing=$(query "$to" "$tables_sql")
  if [[ $existing == *'"payload_migrations"'* ]]; then
    echo "$to already has the content; nothing to copy."
    return
  fi
  if [[ $existing != "[]" ]]; then
    echo "$to isn't empty but has no Payload tables: $existing" >&2
    echo "Stopping rather than mix databases. Check what it holds." >&2
    return 1
  fi

  # Schema and rows separately: a single export puts each table's rows straight after it, so rows
  # that reference a later table (articles' images, in media) fail to import
  # Not local: the EXIT trap runs after main has returned
  schema=$(mktemp -t d1-schema.XXXXXX)
  rows=$(mktemp -t d1-rows.XXXXXX)
  trap 'rm -f "$schema" "$rows"' EXIT
  echo "Exporting $from..."
  pnpm exec wrangler d1 export "$from" "$where" --no-data --output "$schema"
  pnpm exec wrangler d1 export "$from" "$where" --no-schema --output "$rows"
  echo "Importing into $to..."
  pnpm exec wrangler d1 execute "$to" "$where" --file "$schema" --yes
  pnpm exec wrangler d1 execute "$to" "$where" --file "$rows" --yes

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
}

# Runs one SQL statement and prints its rows as JSON; fails if D1 returns an error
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
      console.log(JSON.stringify(output[0].results));
    });
  '
}

# One statement counting every table's rows (one column per table), from query's list of tables.
# Subqueries, not UNION ALL: D1 limits how many SELECTs one compound query may have
row_counts_sql() {
  # shellcheck disable=SC2016 # JavaScript, not shell, expansions
  node -e '
    const tables = JSON.parse(process.argv[1]).map((row) => row.name);
    // Payload names tables in snake_case, so they need no escaping
    console.log(`select ${tables.map((t) => `(select count(*) from "${t}") as "${t}"`).join(", ")}`);
  ' "$1"
}

json_length() {
  node -e 'console.log(JSON.parse(process.argv[1]).length)' "$1"
}

main
