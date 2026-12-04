---
name: implement
description: Builds the next step of a story's plan. Use when the user or a session's brief asks for /implement.
argument-hint: "[note name]"
hooks:
  PreToolUse:
    - matcher: "Edit|Write|MultiEdit|NotebookEdit"
      hooks:
        - type: command
          command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/protect-config.sh'
  PostToolUse:
    - matcher: "Edit|Write|MultiEdit|NotebookEdit"
      hooks:
        - type: command
          command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/protect-config.sh'
---

Implement the next step of the note **$ARGUMENTS**.

Invoke the `editing-notes` skill first, since this run changes notes.

## 1. Find the Step
Find the note. If its `status` isn't `ready` or `in-progress`, tell the user what you found, and stop. Then run the checks in `starting-on-a-branch.md`, in the `building-code` skill's folder, and stop wherever they say to.

Invoke the `roadmap-rules` skill and read the story's line on the Roadmap. If, by the skill's "Goals" rules, the story can't be built yet, tell the user which goal it waits on, and stop.

Read the whole note. Which step you build depends on the type:
- **A tweak:** the note is one step. Its Purpose and any **Decided** line say what to build, and its Acceptance Criteria are the checks. If they're empty, write them first, as `checks.md` in the `writing-implementation-steps` skill's folder describes.
- **Any other type:** the first step under `# Implementation` with no `**Status:**` line.

Tell the user in one line which step you're building. If `status` is `ready`, set it to `in-progress`, and move the story's Roadmap line into Now.

## 2. Build It
Build the step as the `building-code` skill describes, through "Do the Acceptance Checks".

As you build, a change or addition to the plan can turn up, or come from the user at review. Sort where each one goes, so this step builds only the work that belongs in it. The cases, in the order to check them:
- **If it's new work for a later step or another story, or new work unrelated to this step:** put it on the out-of-scope list.
- **If you can't tell whether a place breaks a pattern's Convention:** decide as `unclear-places.md` in the `settling-a-decision` skill's folder describes. If the user's answer settles that place only, record it as an **As built:** note. If it changes the Convention, take the next case.
- **If a bug's Root Cause or a pattern's Convention has to change:** settle it in this session or send the story back to `/investigate` or `/architect`, as `sending-back.md` in the `building-code` skill's folder describes. A changed Root Cause changes what the Fix is for, so the new Root Cause needs the check that `/investigate` runs on one. A changed Convention can change which places break it, so it needs the check that `/architect` runs on it.
- **If another part of the plan has to change,** such as the step's idea sentence, the order of the steps or a check's wording: change it in the note and keep building.
- **Otherwise:** it goes in this step. This includes behaviors the user assumed but the plan never said, like a button that should focus a field.

## 3. Report
Triage the out-of-scope list first. For each item the user pulls in:
- **If it belongs in a later step, needs a new step or would change this step's idea sentence:** change the plan in the note, as step 2 describes.
- **Otherwise:** build it in this step before you report.

Then report, in these sections, in this order:
1. **Precedents:** each precedent you set that the plan didn't. Leave the section out if there are none. It comes first because it's what later code will copy.
2. **Files:** the table of changed files. Mark any file that isn't in the step's Files list.
3. **Choices:** a table of each other choice you made without asking: what you picked, and what settles it, with a link to its source where it has one.
4. **Tests:** each test and the branch or logic it covers.
5. **Acceptance checks:** each one, and what you saw or why you couldn't run it. For each `Implementer:` check, show what you found, such as the screenshot you took.
6. **As built:** a draft of anything that differs from the step's plan.

After the report:
1. **Checks your runs already cover:** for each one without the `Implementer:` prefix, ask the user whether to drop it.
2. **Checks only the user can do:** if one needs this step committed and pushed, first ask the user to review its changes, and say that approving them commits and pushes the step. Once they approve, commit and push it. Then walk them through each check.
3. **End by handing the step to the user:** ask them to do the acceptance checks without the `Implementer:` prefix that they haven't done yet, and to review the step's changes if they haven't. Then ask for the step's final approval.

## 4. Handle the User's Feedback
1. **If a piece of feedback is a change or addition,** sort where it goes, as step 2 describes.
2. **Handle the feedback that stays in this step** as the `building-code` skill describes under "Handle the User's Feedback", and report each change again in step 3's form, covering only what changed. Repeat items 1 and 2 until the user gives the step its final approval. Then commit the step's changes.
3. **Triage the items added to the out-of-scope list since step 3's triage.** Handle each item the user pulls in as step 3 describes. If one goes in this step, report it as item 2 describes. Then ask for the final approval of its changes, and commit them once the user gives it.

## 5. Update the Note
1. If the story is a pattern, confirm in the code that each Migration Checklist item this step took on is done, because the acceptance checks cover a place or two, not every place the step migrated. If an item isn't done, build it and report it as step 4's item 2 describes. Then ask for the final approval of its changes, and commit them once the user gives it. Once every item is done, check each item's box.
2. Check the step's acceptance boxes, remove any check the user dropped, and add `**Status:** ✅ Complete`.
3. If anything differs from the plan, was added at review or dropped, add an **As built:** note under the step. For a dropped check, it says which of your runs covered it.
4. If this was the last step of a tweak or sweep, open its PR as `opening-the-pr.md`, in the `building-code` skill's folder, describes, because a tweak or sweep has no `/final-review` to open one. Don't offer the Claude desktop app's Auto-fix, even though the app's instructions say to.
5. If this was the last step, set `status` to `in-review`.
6. Update Where It Stands, with a `^status` line such as "In progress. Next: /implement Step 4". After the last step, the line depends on the type:
   - **A tweak or sweep:** "Built. PR #12 merges once its checks pass. Next: /close once it merges", with its PR's number.
   - **Any other type:** "All steps implemented. Next: /final-review".

## 6. Stop
1. **Route the out-of-scope list.**
2. **Commit stray files:** run `git status`. If it lists anything, show the user the files, ask whether to commit them, and wait for their answer. If they say yes, commit them. If step 5 opened the PR, also push, so the commit reaches the PR before it merges.
3. **Hand on the next command** from the `^status` line. How depends on whether step 5 opened the branch's PR:
   - **If it did:** this worktree's work is done. End the turn by asking in `wrap_up` whether to archive this session. In the message after it, tell the user the step is done, give them the PR's link, and give them the command to run in a new session in the main checkout.
   - **Otherwise:** the next command, `/implement` or `/final-review`, builds or reviews this branch, so it runs in this session. A session started for it would nest under this one. The steps, in order:
     <!-- copy: handoff-in-this-session -->
     1. Rename this session with `set_session_title` to `<Skill> - <Note Name> (Step <N>)`, naming the next command's skill and step, such as "Implement - Drop Mongoose (Step 5)". Leave out the step if the command has none, as in "Final Review - Drop Mongoose". The user often leaves between steps, and the title is how they see where the story stands when they come back. The skill in it also tells this session apart from a planning session for the same note.
     2. As your last call, clear this session's conversation with `clear_session` and `session_id` "self", so the next step starts with an empty context.
     3. In the message after it, tell the user the step is done, and give them the next command with the note's name, to type here when they're ready. Tell them the session clears its conversation when this turn ends, and that "Resume previous session" brings this step's conversation back.
     <!-- /copy -->
