#!/bin/sh
# Checks the notes repo for the rules in the editing-notes and roadmap-rules
# skills that can be checked mechanically. Reports paths from the notes repo's
# root.
# - Per note: only the notes named as arguments, so a session names each note
#   it changed. Older notes are brought up to spec when they're worked on, so
#   unnamed ones aren't checked. The Roadmap gets no per-note checks, because it
#   has no ^status line or Where It Stands and the whole-vault checks cover it.
#   Includes text Obsidian would read as an HTML tag.
# - Whole vault: merge conflicts, broken links, blocked-by entries and Roadmap
#   status embeds. On the Roadmap, also the markers on Now, Next and Planning
#   lines, and that the Goals, Next and Planning lists are numbered in order.
# Changes nothing. Exits 1 if it reports anything.
# Usage: sh scripts/vault-lint.sh [note name or path ...]

. "$(dirname "$0")/notes-repo.sh"
cd "$notes_repo" || exit 1
roadmap="Roadmap.md"
tmp=$(mktemp -d) || exit 1
trap 'rm -rf "$tmp"' EXIT

vault_files > "$tmp/all"
grep '\.md$' "$tmp/all" | sort > "$tmp/notes"
grep -v '\.md$' "$tmp/all" | while IFS= read -r f; do basename "$f"; done | sort -u > "$tmp/files"
while IFS= read -r n; do basename "$n" .md; done < "$tmp/notes" | sort -u > "$tmp/names"

# Notes to check one by one.
for arg in "$@"; do
  [ "$(basename "$arg" .md)" = "Roadmap" ] && continue
  case "$arg" in
    ("$notes_repo"/*) echo "${arg#"$notes_repo"/}" ;;
    (*.md) echo "$arg" ;;
    # A name that matches no note goes through, so the per-note loop reports it.
    (*) grep -E "(^|/)$(printf '%s' "$arg" | sed 's/[][\.*^$()+?{}|/]/\\&/g')\.md$" "$tmp/notes" || echo "$arg" ;;
  esac
done > "$tmp/named"

report="$tmp/report"
: > "$report"
add() { printf '%s\n' "$1" >> "$report"; }

# Each Roadmap list line whose first link is a note: "name<TAB>line number<TAB>section<TAB>heading<TAB>line".
awk '
  /^# / { section = substr($0, 3); heading = ""; next }
  /^## / { heading = substr($0, 4); next }
  {
    item = $0
    if (!sub(/^[ \t]*([-*]|[0-9]+\.)[ \t]+\[\[/, "", item)) next
    name = item; sub(/[]|#\\].*/, "", name)
    printf "%s\t%d\t%s\t%s\t%s\n", name, NR, section, heading, $0
  }' "$roadmap" > "$tmp/lines"

# --- Per note ---
while IFS= read -r note; do
  [ -f "$note" ] || { add "$note: not found"; continue; }
  name=$(basename "$note" .md)
  case "$note" in
    (goals/*) ;;
    (*)
      grep -q ' \^status$' "$note" || add "$note: no ^status line under Where It Stands"
      grep -q '^# Where It Stands' "$note" || add "$note: no # Where It Stands section"
      ;;
  esac
  line=$(awk -F '\t' -v n="$name" '$1 == n' "$tmp/lines" | head -1)
  case "$note" in
    (features/*|archive/*)
      if [ -n "$line" ] && ! printf '%s' "$line" | grep -qF "![[$name#^status]]"; then
        add "$note: its Roadmap line ($roadmap:$(printf '%s' "$line" | cut -f2)) doesn't embed ![[$name#^status]]"
      fi
      # A status line on the Roadmap names the next skill or links what blocks the story.
      status=$(grep ' \^status$' "$note" | head -1)
      if [ -n "$line" ] && [ -n "$status" ] && ! printf '%s' "$status" | grep -qE '(^|[ (])/[a-z]|\[\['; then
        add "$note: its ^status line names no /skill and links no blocker: $status"
      fi
      ;;
  esac
  if grep -q '^## What Belongs Here' "$note" && [ -n "$line" ]; then
    onLine=$(printf '%s' "$line" | cut -f5 | grep -oE '🎯 \[\[[^]|]+' | sed 's/^🎯 \[\[//' | sort -u)
    at="$roadmap:$(printf '%s' "$line" | cut -f2)"
    section=$(printf '%s' "$line" | cut -f3); heading=$(printf '%s' "$line" | cut -f4)
    case "$name" in
      (*\ [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]) ;;
      (*)
        # A collecting note's own line carries no goal links and sits in Collecting Notes.
        [ -n "$onLine" ] && add "$note: its Roadmap line ($at) carries 🎯 links, but a collecting note's own line carries none"
        case "$section" in
          (Now|Next|Planning) add "$note: its Roadmap line ($at) sits in $section, but a collecting note's own line goes in Collecting Notes in Later" ;;
          (Later) [ -n "$heading" ] && [ "$heading" != "Collecting Notes" ] &&
            add "$note: its Roadmap line ($at) sits under \"$heading\", but a collecting note's own line goes in Collecting Notes" ;;
        esac
        ;;
    esac
  fi
  comments=$(grep -c '%%' "$note")
  if [ "$comments" -gt 0 ]; then
    add "$note: $comments line(s) with %% template comments. Remove them if this session worked on the note, not if it only edited it in passing"
  fi
  # Obsidian reads <word> outside code as an HTML tag, and one never closed stops
  # the rest of the note rendering. Code, %% comments and \< are safe.
  awk '
    FNR == 1 { fence = 0; comment = 0 }
    /^[ \t]*```/ { fence = !fence; next }
    fence { next }
    {
      line = $0; kept = ""
      while ((i = index(line, "%%")) > 0) {
        if (!comment) kept = kept substr(line, 1, i - 1)
        comment = !comment; line = substr(line, i + 2)
      }
      if (!comment) kept = kept line
      gsub(/`[^`]*`/, "", kept); gsub(/\\</, "", kept)
      if (match(kept, /<\/?[A-Za-z][^<>]*>/))
        printf "%s:%d: %s reads as an HTML tag in Obsidian and breaks the rest of the note. Put it in backticks, such as `<date>`, or write \\<date>\n", FILENAME, FNR, substr(kept, RSTART, RLENGTH)
    }' "$note" >> "$report"
done < "$tmp/named"

# --- Whole vault ---
# Merge conflicts Obsidian Git left in a note.
tr '\n' '\0' < "$tmp/notes" | xargs -0 grep -Hn '^<<<<<<<' |
  sed 's/:<<<<<<<.*$/: a merge conflict from Obsidian Git, for Sarah to resolve in Obsidian. Tell her rather than resolving it, even in a note this session changed/' >> "$report"

# Broken links, skipping code spans, fenced blocks and %% comments, where links
# are examples.
tr '\n' '\0' < "$tmp/notes" |
  xargs -0 awk -v names="$tmp/names" -v files="$tmp/files" '
    BEGIN {
      while ((getline n < names) > 0) note[n] = 1
      while ((getline f < files) > 0) file[f] = 1
    }
    FNR == 1 { fence = 0; comment = 0 }
    /^[ \t]*```/ { fence = !fence; next }
    fence { next }
    {
      line = $0; kept = ""
      # Keep only the text outside %% comments, which can span lines.
      while ((i = index(line, "%%")) > 0) {
        if (!comment) kept = kept substr(line, 1, i - 1)
        comment = !comment; line = substr(line, i + 2)
      }
      if (!comment) kept = kept line
      line = kept; gsub(/`[^`]*`/, "", line)
      while (match(line, /\[\[[^]]+\]\]/)) {
        t = substr(line, RSTART + 2, RLENGTH - 4); line = substr(line, RSTART + RLENGTH)
        sub(/[|#].*/, "", t); sub(/\\$/, "", t); sub(/.*\//, "", t)
        if (t == "") continue
        if (t ~ /\.md$/) sub(/\.md$/, "", t)
        if (t ~ /\.[A-Za-z0-9]+$/ && !(t in note)) { if (!(t in file)) printf "%s:%d: link to a missing file: %s\n", FILENAME, FNR, t }
        else if (!(t in note)) printf "%s:%d: link to a missing note: [[%s]]\n", FILENAME, FNR, t
      }
    }' >> "$report"

# blocked-by entries must not point at closed stories. A done or dropped story
# stays in features/ until /close removes it from the notes that wait on it, so
# only an archived one is reported here.
grep '^features/' "$tmp/notes" | while IFS= read -r n; do
  awk 'FNR == 1 && $0 != "---" { exit } FNR > 1 && $0 == "---" { exit }
    /^[A-Za-z_-]+:/ { on = ($0 ~ /^blocked-by:/) } on' "$n" | grep -oE '\[\[[^]|#]+' | sed 's/^\[\[//' |
    while IFS= read -r t; do
      target=$(grep -F "$t.md" "$tmp/notes" | while IFS= read -r c; do [ "$(basename "$c" .md)" = "$t" ] && echo "$c"; done | head -1)
      case "$target" in
        ("") ;; # a deleted note is already reported as a broken link
        (features/*) ;;
        (*) add "$n: blocked-by [[$t]], which is closed ($target)" ;;
      esac
    done
done

# Roadmap status embeds must point at a note with a ^status line.
grep -oE '!\[\[[^]#]+#\^status\]\]' "$roadmap" | sed -E 's/^!\[\[//; s/#\^status\]\]$//' | sort -u |
  while IFS= read -r t; do
    target=$(grep -F "$t.md" "$tmp/notes" | while IFS= read -r c; do [ "$(basename "$c" .md)" = "$t" ] && echo "$c"; done | head -1)
    [ -n "$target" ] && ! grep -q ' \^status$' "$target" && add "$roadmap: embeds [[$t#^status]], but $target has no ^status line"
  done

# Every Now and Next line needs a 🎯 link to the building goal, 🚨, 🔥, 📌 or 🔁, and
# every Planning line a 🎯 link to the planning goal. A goal's release markers,
# such as " · releasing · Next: /ship-goal", can follow "- building".
awk '
  /^# / { section = substr($0, 3); next }
  section == "Goals" && /- (building|planning)( ·|$)/ {
    g = $0; sub(/.*\[\[/, "", g); sub(/[]|].*/, "", g)
    if (/- building( ·|$)/) building[g] = 1; else planning[g] = 1
    next
  }
  (section == "Now" || section == "Next" || section == "Planning") && /^[ \t]*([-*]|[0-9]+\.)[ \t]+/ {
    if (section != "Planning" && (index($0, "🚨") || index($0, "🔥 Hotfix:") || index($0, "📌") || index($0, "🔁"))) next
    rest = $0; ok = 0
    while (match(rest, /🎯 \[\[[^]|]+/)) {
      g = substr(rest, RSTART, RLENGTH); sub(/^🎯 \[\[/, "", g)
      if (section == "Planning" ? (g in planning) : (g in building)) ok = 1
      rest = substr(rest, RSTART + RLENGTH)
    }
    if (!ok && section == "Planning") printf "%s:%d: a Planning line with no 🎯 link to the planning goal\n", FILENAME, NR
    else if (!ok) printf "%s:%d: a %s line with no 🎯 link to the building goal, 🚨, 🔥, 📌 or 🔁\n", FILENAME, NR, section
  }' "$roadmap" >> "$report"

# Goals, Next and Planning are numbered lists whose numbers run 1, 2, 3 in order.
awk '
  /^# / { section = substr($0, 3); prev = 0; next }
  (section == "Goals" || section == "Next" || section == "Planning") && /^[0-9]+\. / {
    num = $0; sub(/\..*/, "", num); num += 0
    if (num != prev + 1 && prev == 0) printf "%s:%d: the %s list starts at %d, so it needs renumbering\n", FILENAME, NR, section, num
    else if (num != prev + 1) printf "%s:%d: a %s line numbered %d follows %d, so the list needs renumbering\n", FILENAME, NR, section, num, prev
    prev = num
  }' "$roadmap" >> "$report"

if [ -s "$report" ]; then
  echo "Found:"
  sed 's/^/- /' "$report"
  status=1
else
  echo "No issues."
  status=0
fi
if [ $# -gt 0 ]; then
  echo "Checked $(grep -c . "$tmp/named") named note(s) and the whole vault."
else
  echo "No notes were named, so only the whole-vault checks ran."
fi
exit "$status"
