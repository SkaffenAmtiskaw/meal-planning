# Counting a Repeat
The issue was reported before and has happened again, so its analysis is already written. This session only updates the count that tells the user whether a known issue is as rare as it looked. The steps, in order:

1. **Check out the notes:** check out the notes repo's `main`, as "Branches" in the `routine-sessions` skill describes.
2. **Find the note:** search `features/` in the notes clone for the issue ID. What to do depends on what you find:
   - **If the note's Roadmap line is in Known Issues:** add `New occurrences` to the count on its `^status` line. If the note names more than one PostHog issue, count only the first one it names, because one failure can open several issues. If the block shows more harm than the note describes, such as a different page breaking, add that under `# Symptoms` with the date.
   - **If its line is anywhere else:** change nothing, because the bug is already waiting for a fix.
   - **If no note names the issue:** change nothing. A bug's note is deleted once the bug is dropped, or once its fix reaches `develop`. So a new note could repeat work that's done and waiting for its release.
3. **Push the note:** if you changed it, run `sh scripts/vault-lint.sh "<note>"`, fix what it reports in the note, then commit and push it as "Branches" in the `routine-sessions` skill describes.
4. **End with a summary** for the user: the issue's name and PostHog link, its new occurrences, and the note's new count or why nothing changed. If the harm looks worse than the note first said, open with that. If no note names the issue, tell the user that marking it suppressed in PostHog stops these sessions, and that an error marked resolved gets a new note if it comes back.
