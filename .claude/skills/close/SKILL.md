---
name: close
description: Closes a done or dropped story, archiving or deleting its note, and updates the notes around it. Use when a story is done or being dropped.
argument-hint: "[note name]"
model: sonnet
disable-model-invocation: true
hooks:
  PreToolUse:
    - matcher: "Edit|Write|MultiEdit|NotebookEdit"
      hooks:
        - type: command
          command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/notes-only-edits.sh'
---

Close the story **$ARGUMENTS**: keep its note in `archive/` in the notes repo while an open story needs it, or delete it, and bring the notes around it up to date.

Invoke the `editing-notes` skill first, since this run changes notes.

This session runs in the main checkout and can't edit the code repo. Its work is mechanical. If it finds something that needs judgment and that its steps don't cover, such as a decision no doc records or work that looks overlooked, put the facts on the out-of-scope list for step 6 to route. Don't draft, fix or settle it. Decisions about the story belonged to its own steps, and whatever they missed is for the skill that takes up the routed item.

## 1. Read the Note
Find the note in the notes repo and read all of it. Where it is and its `status` decide the kind of close:
- **`in-review`, in `features/`, with a PR on its `^status` line:** a story is done only once its PR has merged, so check the PR with `gh pr view <number> --json state`. If its `state` is `MERGED`, set `status` to `done` and go on as the next case describes. Otherwise, tell the user the PR is still open, or closed without merging, and stop.
- **`done`, in `features/`:** a done close. Check that every step is marked ✅ Complete, ❌ Will Not Do or 🚛 Moved, and that each 🚛 target note holds the moved work as `.claude/skills/filing-work/content-from-another-note.md` describes. If anything is missing, tell the user what you found and stop.
- **A hub, in `features/`:** check each story it lists. If any is still open (its note is in `features/`), tell the user which ones and stop. Otherwise, it's a done close.
- **`dropped`, in `features/`:** a dropped close. Ask the user whether any part of the story is still wanted somewhere else, such as a step or a piece of its design. Each part they name goes on the out-of-scope list.
- **Any other status, in `features/`:** ask the user whether they're dropping the story. If they are, it's a dropped close, so ask about its parts as the case above describes. Otherwise, stop.
- **In `archive/`, with an empty or missing `kept-for`:** a re-close, since the story itself closed earlier.
- **In `archive/`, with stories in `kept-for`:** tell the user which stories it's kept for, and stop.
- **A goal or standing goal, in `goals/`:** tell the user `/close` doesn't close these, and stop.

## 2. Find Everything That Points to It
Run `sh scripts/note-refs.sh "<note name>"`. Sort the matches it lists into the kinds below, leaving out this story's own Roadmap line, which step 7 removes.
- **Content:** a note that relies on content that only this note holds. It embeds a section or image, or sends the reader here for a design, a decision or a rationale ("as the approved design in the archived [[Mobile Month View]] note specifies").
- **Blocker:** an entry in another story's `blocked-by`, a collecting note item's `**Blocked by [[Name]]:**` marker, or a Roadmap line that says it waits on this story.
- **Kept-for:** an archived note with this story in its `kept-for`.
- **Hub list:** a row for this story in a hub's Child Stories table.
- **The user's comment:** a line tagged or signed with the user's name, whether or not the script labels it as the user's comment.
- **Passing mention:** any other line in the vault, like "unblocks [[X]]", "follow-up to [[X]]" or "Depends on: [[X]]". This includes a line that relies on content now in `docs/`, such as a done pattern's Convention, because the reader no longer needs this note for it.
- **Outside the vault:** code comments, docs, skills and agents.
- **Archived with no `kept-for`:** each note the script lists in its last section.

Save the list, and mark each match as you handle it.

## 3. Keep or Delete
The note is needed by every open story with a Content match. If a Content match is in an archived note, the stories in that note's `kept-for` need this note.

1. Settle each archived note the script listed with no `kept-for`. What to do depends on the note:
   - **If it has its own Roadmap line:** it's waiting for its own `/close`, which the end of step 5 sets up once no open story needs a note. So no story needs this note through it, and there's nothing to settle.
   - **Otherwise, if it has a Content match:** it doesn't say which stories need this note. Ask the user which open stories it's kept for, and write their answer into its `kept-for`. If they name none, that note needs its own `/close`, which the end of step 5 sets up.
   - **Otherwise:** it only mentions this note, or this note links to it, so it doesn't bear on whether this note is kept, and there's nothing to settle.
2. Go through the open stories that need this note. What to do depends on the case:
   - **If another open story needs the same content,** the content can't move, because a design stays in one copy. Keep this note for the story without asking.
   - **Otherwise,** ask the user which they want: keep this note for the story, or move the content the story relies on into the story's own note, so the story no longer needs this one. Step 5 makes the move.
3. Tell the user the outcome in one line: which stories the note is kept for, or that it will be deleted. This lets them catch a wrong one before step 7 acts on it. Go on without waiting for a reply.

## 4. Handle the Stories That Waited on It
Skip this for a re-close. Otherwise, handle each Blocker match by what it is:
- **A collecting note item's `**Blocked by [[Name]]:**` marker:** for a done close, remove the marker. For a dropped close, ask the user whether the item still stands, now waits on something else, or should be removed.
- **Anything else:** the story it's in is a waiting story. Take each waiting story in turn:
  1. **For a dropped close,** ask the user what the waiting story waits on now: nothing, another story or a decision. If something still blocks it, update its `blocked-by`, its `^status` line and its Roadmap line to match, and go on to the next story.
  2. Remove this story from the waiting story's `blocked-by` list, and from any "waiting on" wording on its `^status` line and Roadmap line. If its `blocked-by` still has entries, go on to the next story.
  3. Check the waiting story's next step. If it would build on work planned while this story was open, such as an approach or steps, and wouldn't check that work against the code first, make `/check-drift` the next step on its `^status` line. That work may not fit the code once this story closes: a done story's changes have landed, and a dropped story's never will. For example, `/plan-steps` checks the note against the commits since it was confirmed, so it catches a done story's changes but not the ones a dropped story never made.

## 5. Update the Other Notes
Go through the rest of the matches. What to do depends on the kind:
- **Content:** if the user chose in step 3 to move the content a story relies on into the story's own note, move it now, as `.claude/skills/filing-work/content-from-another-note.md` describes for work moving out of a note. Then reword the line in the story's note so it no longer sends the reader here.
- **Kept-for:** remove this story from the archived note's `kept-for`. If the list is now empty, that note needs its own `/close`.
- **Hub list:** remove this story's row from the hub's Child Stories table. If the hub now has no open stories left and its `^status` line says `Next: its child stories`, it needs its own `/close`.
- **The user's comment:** if it's now done or out of date, follow the rule for the user's comments.
- **Passing mention:** what to do depends on what the line relies on and what happens to this note:
  - **If it relies on content that now lives in `docs/`:** swap the link to this note for one to the `docs/` section that holds the content.
  - **Otherwise, if this note is being deleted:** reword or remove the mention, as the `deleting-a-note` skill describes in step 2.
  - **Otherwise:** reword the mention only if it's out of date.
- **Outside the vault:** add it to the out-of-scope list.

**A note that now needs its own `/close`:** set its `^status` line to "Next: /close" and give it a Roadmap line, so it isn't forgotten.

## 6. Route the Out-of-Scope Items
Handle the out-of-scope list now, before step 7 deletes the note and step 8 deletes the files only the note embeds:
- **The parts of this story the user named in step 1:** route them without triage, since the user has already said they're wanted.
- **Everything else:** triage and route it.

## 7. Close the Note
1. Remove the note's own line from the Roadmap, as the `deleting-a-note` skill describes in step 3.
2. Keep or delete the note, as step 3 settled:
   - **Keep:**
     1. For a dropped close, set `status` to `dropped`.
     2. Set the `^status` line to "Done." or "Dropped.".
     3. Add `kept-for` to the frontmatter with the stories it's kept for, each as a `"[[link]]"`.
     4. If the note is in `features/` in the notes repo, move it to `archive/`. Leave its files where they are, since Obsidian finds embeds by name.
   - **Delete:** delete the note.

## 8. Delete Unused Files
Delete the files nothing references anymore, as the `deleting-a-note` skill describes in step 5.

## 9. Find the Story's Session and Worktree
The story's session offers to archive itself once its work is done. If that offer was missed or turned down, the session still holds a worktree slot, and this close is the last point anyone looks. If the story has no PR, skip this step. Otherwise, its branch is the head branch of the PR step 1 checked, from `gh pr view <number> --json headRefName`. Run `list_sessions` and find any session on that branch. What to do depends on the branch:
- **Not `hotfix/`:** if a session is on it, step 10 asks the user whether to archive it.
- **`hotfix/`:** its worktree was made with git, not by the desktop app, so archiving doesn't remove it. Run `git worktree list`, and go by what it shows for that branch:
  - **No worktree on that branch:** there's nothing to remove.
  - **A session is on that branch:** that session may still be working there, so leave the worktree for now. Step 10 asks the user whether to archive the session, and on a yes, removes the worktree as the next case describes.
  - **Otherwise:** run `git worktree remove <path>`, then `git branch -D <branch>`. If git refuses because the worktree has uncommitted changes, tell the user, and leave it.

## 10. Report and Stop
If step 9 found a session on the story's branch, end the turn by asking in `wrap_up` whether to archive it, naming the session.

In the message after `wrap_up`, report these to the user:
- whether the note was kept, and for which stories, or deleted
- each mechanical edit, grouped by note
- each file deleted as unused
- the stories that were unblocked, and where their Roadmap lines went
- each goal whose line under Goals now names `/finish-goal` or `/ship-goal`
- the follow-ups: each note that needs `/close` in a new session, why, and where its Roadmap line went
- for a hotfix, whether its worktree and branch were removed, and if not, why

If the user says yes to archiving the session, call `archive_session` with its id. For a hotfix, then remove its worktree and branch as step 9's last case describes.

Stop there, and don't start on any other note. A session that has worked through one note's references has too little room left to work another one well.
