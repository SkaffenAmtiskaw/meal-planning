#!/bin/sh
# Lists the commits after a date, each with the files it changed, then the
# uncommitted changes, so /plan-steps and /check-drift can judge whether the
# code has moved on since a note's `confirmed` date without running git by
# hand. Changes nothing.
# Usage: sh scripts/commits-since.sh <YYYY-MM-DD>

cd "$(dirname "$0")/.." || exit 1
since="$1"
if ! printf '%s' "$since" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'; then
  echo "Usage: sh scripts/commits-since.sh <YYYY-MM-DD>"
  exit 1
fi

# A commit made on the date itself counts as before it, so the log starts at
# the end of that day. Each commit line starts with a marker, so the awk can
# tell it from its file lines; long subjects are cut to keep the list short.
echo "Commits after $since (hash, date, subject, then its files):"
git log --since="$since 23:59:59" --date=short --format='@@%h %cd %s' --name-only |
  awk '
    /^$/ { next }
    /^@@/ {
      line = substr($0, 3)
      if (length(line) > 160) line = substr(line, 1, 157) "..."
      print line
      found = 1
      next
    }
    { print "  " $0 }
    END { if (!found) print "  none" }'

echo
echo "Uncommitted changes (git status --short):"
changes=$(git status --short)
if [ -z "$changes" ]; then
  echo "  none"
else
  printf '%s\n' "$changes" | sed 's/^/  /'
fi
