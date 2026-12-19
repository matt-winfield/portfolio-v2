#!/bin/bash
# Runs scripts/check.sh when Claude wants to stop in a cloud session, and sends
# it back to fix what failed (exit 2). Only in the cloud: hooks run outside
# the sandbox, so on a laptop the checks could reach everything there.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

TRIES=/tmp/portfolio-check.tries

# Nothing changed on this branch, so there's nothing to check
base=$(git merge-base origin/main HEAD 2>/dev/null)
if [ -n "$base" ] && git diff --quiet "$base" && [ -z "$(git ls-files --others --exclude-standard)" ]; then
  rm -f "$TRIES"
  exit 0
fi

# The checks pass, so Claude can stop
if bash scripts/check.sh > /tmp/portfolio-check.log 2>&1 < /dev/null; then
  rm -f "$TRIES"
  exit 0
fi

# Still failing after three tries, so let Claude stop and say so
echo try >> "$TRIES"
if [ "$(wc -l < "$TRIES")" -gt 3 ]; then
  rm -f "$TRIES"
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'
  exit 0
fi

# Show Claude what failed, and send it back
echo "scripts/check.sh failed:" >&2
tail -n 80 /tmp/portfolio-check.log | tail -c 8000 >&2
echo "The full output is in /tmp/portfolio-check.log." >&2
echo "If a check is wrong or you can't reach something, don't work around it. Say what's blocking you." >&2
echo "Checks failed"
exit 2
