#!/bin/sh
# Fails when two copies of the same steps in the agent instructions differ, so a change to one
# copy can't be committed without the others. A copy sits between `<!-- copy: <name> -->` and
# `<!-- /copy -->` lines, and copies with the same name must match apart from indentation, so the
# same steps can sit at different list depths. The pre-commit hook runs it when a file under
# .claude/ changes.
# Usage: sh scripts/skill-copies.sh

files=$(find .claude/skills .claude/agents -name '*.md' 2>/dev/null | sort)
[ -n "$files" ] || exit 0

# shellcheck disable=SC2086
awk '
  function fail(msg) { print "skill-copies.sh: " msg; failed = 1 }
  FNR == 1 && name != "" { fail(start " opens copy \"" name "\" with no <!-- /copy --> after it"); name = "" }
  {
    line = $0
    sub(/^[ \t]+/, "", line)
    sub(/[ \t]+$/, "", line)
  }
  line ~ /^<!-- copy: [^ ]+ -->$/ {
    if (name != "") fail(start " opens copy \"" name "\" with no <!-- /copy --> after it")
    name = line
    sub(/^<!-- copy: /, "", name)
    sub(/ -->$/, "", name)
    start = FILENAME ":" FNR
    text = ""
    next
  }
  line == "<!-- /copy -->" {
    if (name == "") { fail(FILENAME ":" FNR " closes a copy that was never opened"); next }
    if (!(name in first)) { first[name] = text; firstAt[name] = start }
    else if (first[name] != text) fail("copy \"" name "\" at " start " differs from its copy at " firstAt[name] ". Make them match.")
    name = ""
    next
  }
  name != "" { text = text line "\n" }
  END {
    if (name != "") fail(start " opens copy \"" name "\" with no <!-- /copy --> after it")
    exit failed
  }
' $files
