#!/bin/bash
# The fast checks a change has to pass before it's merged. CI's PR checks
# (.github/workflows/pr.yml), the pre-push hook (.husky/pre-push) and the Stop
# hook in cloud sessions (.claude/hooks/on-stop.sh) all run this. CI also
# builds both Workers, checks their size, and runs the end-to-end tests.
# Every check runs even if an earlier one failed, and the script ends with the
# list of what failed.
set -uo pipefail
cd "$(dirname "$0")/.."

failed=()

check() {
  local name=$1
  shift
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::group::$name"; else echo "── $name"; fi
  "$@"
  local status=$?
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::endgroup::"; fi
  if [ "$status" -ne 0 ]; then
    failed+=("$name")
    if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::error::$name failed"; fi
  fi
}

payload_types_up_to_date() {
  local types=site/src/features/content/payload-types.ts before
  before=$(git hash-object "$types")
  pnpm --filter portfolio-cms generate:types:payload || return 1
  if [ "$(git hash-object "$types")" != "$before" ]; then
    echo "$types was out of date. It's regenerated now: commit it."
    return 1
  fi
}

# A fresh clone, or a lockfile changed since the last install
if [ ! -f node_modules/.modules.yaml ] || [ pnpm-lock.yaml -nt node_modules/.modules.yaml ]; then
  pnpm install --frozen-lockfile || exit 1
fi

check "Lint (warnings fail)" pnpm lint
check "Formatting" pnpm format:check
check "Typecheck" pnpm typecheck
check "Unit tests" pnpm test
check "Payload types are up to date" payload_types_up_to_date

if [ ${#failed[@]} -gt 0 ]; then
  echo
  echo "Failed checks:"
  printf -- "- %s\n" "${failed[@]}"
  exit 1
fi
echo
echo "All checks passed."
