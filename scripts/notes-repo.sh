# Sourced by the scripts that read the notes repo, so finding a note, listing
# the repo's files and searching them are each written once. Sets notes_repo to
# the repo's absolute path, from notes-dir.sh, and exits if it isn't there. The
# functions print paths from the notes repo's root, whatever the caller's
# directory, and skip .git/ and .obsidian/.
# Usage: . "$(dirname "$0")/notes-repo.sh"

notes_repo=$(sh "$(dirname "$0")/notes-dir.sh") || exit 1

# Lists the notes repo's files. Any arguments are find tests that narrow the
# list, such as: vault_files ! -name '*.md'
vault_files() {
  (cd "$notes_repo" && find . \( -name .git -o -name .obsidian \) -prune -o -type f "$@" -print) |
    sed 's|^\./||'
}

# Runs grep -r over the notes repo, with grep's own options and patterns, such
# as: vault_grep -lF -e "$name"
vault_grep() {
  (cd "$notes_repo" && grep -r --exclude-dir=.obsidian --exclude-dir=.git "$@" .) | sed 's|^\./||'
}

# Prints the path of the note named $1. If no note has that name, or more than
# one does, says so on stderr and returns 1, so a caller writes:
#   note=$(find_note "$name") || exit 1
find_note() {
  _find_note_matches=$(vault_files -name "$1.md")
  case $(printf '%s' "$_find_note_matches" | grep -c .) in
    (0)
      echo "No note named \"$1\" in the notes repo." >&2
      return 1 ;;
    (1) printf '%s\n' "$_find_note_matches" ;;
    (*)
      echo "More than one note named \"$1\":" >&2
      printf '%s\n' "$_find_note_matches" >&2
      return 1 ;;
  esac
}

# A user's comment is a line that starts with a name tag ("[Sarah] ...") or
# ends with a signature ("... - Sarah"). These regular expressions match each
# kind, written for awk -v, which turns \\ into \ and \t into a tab. Match them
# against the line with its text in backticks removed, since any name counts.
user_comment_tag='^[ \t]*([-*>][ \t]+)?(\\[[ xX]\\][ \t]+)?\\[[A-Z][a-z]+( [A-Z][a-z]+)?\\]'
user_comment_signature='[^ \t-][ \t]+(-|–|—)[ \t]*[A-Z][a-z]+( [A-Z][a-z]+)?[.]?[ \t]*$'
