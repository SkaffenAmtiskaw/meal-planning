# Recording a Known Issue
Each known issue's note counts how often the bug has been seen, because `/roadmap` uses the count to suggest which ones to fix when a goal starts building. The count is how many times the bug has happened to someone, either as an error in production or because the user or a session ran into it. Finding it by reading the code, or making it happen on purpose, doesn't count, so a bug found that way starts at 0.

How you record the bug depends on whether a note already covers it:
- **If a known issue's note does:** if someone ran into the bug again, add to its count. If its harm turned out worse than the note says, correct the note's Symptoms. If the harm is now serious, as AGENTS.md's "Problems You Find" describes, also ask the user whether to move the line out of Known Issues.
- **If another open note does:** leave that note as it is, because the bug is already waiting for a fix.
- **Otherwise,** write it up:
  1. **The note:** a new note in `features/<area>/` in the notes repo, from `.claude/note-templates/Bug.md`. Under Symptoms, say what goes wrong, how to make it happen and how it was found. Under Who Can Hit This, say why it's rare.
  2. **Its count:** start the note's `^status` line with the count, such as `Known issue, seen 2 times. Next: /shape`.
  3. **Its Roadmap line:** `- [[<note>]] ![[<note>#^status]]` at the end of Known Issues.
