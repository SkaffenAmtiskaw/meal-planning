---
name: final-review
description: Reviews a built story's code and settles each finding with the user. Use when the user or a session's brief asks for /final-review.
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

Review the story **$ARGUMENTS** now that every step is built.

Invoke the `editing-notes` skill first, since this run changes notes.

## Why This Skill Works the Way It Does
This review looks across the steps, at what no single step shows, because the user reviewed each step's diff as it was built. It starts with the overall design, because the details don't matter yet if the design is wrong. Then it checks three things:
1. **Purpose:** whether the built story does what its note set out to do.
2. **Best practice and conventions:** the code against best practice and the project's conventions.
3. **The plan:** the code against the note's plan.

## 1. Read the Note
If the note's `status` isn't `in-review`, or its `^status` line already names a PR, tell the user what you found and stop. A PR on the `^status` line means the review is done. Then run the checks in `starting-on-a-branch.md`, in the `building-code` skill's folder, and stop wherever they say to.

Read the note, but not the story's code until step 3 says to. For a feature, step 3 gets a target design before you read the code, because a review that reads the code first ends up favoring it. The one exception is code you need to check a problem the overall design review finds.

## 2. Find the Story's Code
Run `sh scripts/story-range.sh "<note name>"`. Its range holds only commits made on this branch, so it's the story's code unless the branch also carries other work.

Then tie each file the note doesn't name to the story's work where you can, such as one edited while resolving a merge or one created by a move. The story's files are the ones the note names, plus each file you tied.

Tell the user, in a line or two, the range's first and last commit, whether it includes uncommitted changes, and how many files the note doesn't name. What you do next depends on what you find:
- **If something looks off,** such as a commit that isn't the story's work, uncommitted changes the story didn't make or a file you couldn't tie to it: ask the user about just that, and wait for their answer.
- **Otherwise:** go on to step 3 without waiting, because there's nothing for them to decide.

## 3. Run the Checks
### The Overall Design
If the story made no choice about how something works, skip this part, because there's no design to judge. Examples are a story that only renames code and one that changes nothing in `src/`.

Otherwise, send the `architecture-reviewer` subagent the notes repo's path, the note's name, the story's files and what the story set out to do, such as a feature's behaviors or a bug's symptoms and root cause. Say the story is built. Don't send it the approach or the plan, because a flaw in the plan is one of the things it's there to find. Wait for its report before you start the other checks.

If the design is sound, tell the user in one line and go on. Otherwise, check the reviewer's case against the code it cites, and read no more of the story's code than that. Then:
- **If the case doesn't hold:** tell the user why in one line, and go on.
- **If the user already chose this design over the reviewer's, and the case shows nothing they didn't know then:** count that as their answer to keep the design, and go on. Look for the choice wherever the note records what they decided, such as `# Open Decisions` or a bug's Fix, and in any note it embeds.
- **Otherwise:** show the user the finding now, before any other: the problem, the case, the design the reviewer would choose, sketched as the `sketching-code` skill describes, and how much of the built story would have to be redone. Ask what they want to do:
  - **Change the design in this story:** put any smaller problems from the report on the out-of-scope list, because step 4 won't run. Then send the story back, as "Sending a Story Back" in `sending-back.md`, in the `building-code` skill's folder, describes, and stop, because the rest of the review would cover code that's about to change.
  - **Make it a story of its own:** put it on the out-of-scope list and go on.
  - **Keep the design:** go on.

If you go on, keep any smaller problems in the report for step 4.

### The Three Checks
Back every finding with evidence the user can check: `file:line` for code that's there, or, for something the story doesn't do, where you looked for it. Name the rule, note line or plan line it breaks, such as a Purpose or Symptoms line. A clear bug you come across inside a single step is a finding too.

**For every story:** send the `leftovers-checker` subagent the notes repo's path, the note path, the range in the `<base>..HEAD` form the script's `Range:` line prints, whether uncommitted changes are part of it, and the story's files. Start it in the background, so it runs while you do the rest of this step.

**For a feature,** check 2 runs on a fresh target design, as `target-design.md` in this skill's folder describes.

**For any other type,** there are no behaviors to design a target from, so you do check 2 yourself. Read the conventions the story was meant to apply, such as a pattern's Convention section or the `docs/` file a cleanup aligns code with. Then read the story's files, and check each change against those conventions, the rest of the project's conventions and best practice.

**On an infra story,** also read each change for bugs, because the user wasn't asked to review its diffs.

**Then, for every story,** do checks 1 and 3 yourself:
- **Purpose:** check the built story against what it set out to do. Each place it falls short is a finding.
- **The plan:** compare the code with the note's approach and its steps. The approach is whatever the note says to build or change, in whichever sections hold it. Whether a difference is a finding depends on what it changes:
  - **If it changes what the app does or shows or what the tooling does for the user, or goes against a choice that's the user's call:** it's a finding.
  - **Otherwise,** the difference is only in how the code is written, so it's a finding only if check 2 flags it.

  Keep the finding even when an **As built** note records the difference, because step 4 weighs the note's reason.

## 4. Collect the Findings
Sort what the checks and the agents found:
- **An item the user's answer on the overall design already settles** isn't a finding. If they made the new design a story of its own, that covers the story itself and anything about code the new design would replace. If they kept the design, it covers anything that argues against it.
- **A check 2 or check 3 item that an As built note explains,** with a reason that holds up, isn't a finding.
- **A smaller problem from `architecture-reviewer`** makes the code harder to read, so don't drop it as a small item. If it's in the story's files, add it to the fixes for step 6. Otherwise, handle it as an item outside the story, as below.
- **A small fix, a known issue or a small problem, as AGENTS.md's "Problems You Find" describes,** isn't a finding. Add a small fix to the fixes for step 6, and handle the other two as that section says.
- **Any other item outside the story:** first sort it as triaging the out-of-scope list does in its first step, because that sorting settles some items without the user, such as this story's effect on another story's plan. Whatever is still on the list after it is a finding, and you propose routing it, so the user triages it with the rest in step 5. Such items come from the "Outside this story" section of each agent's report, from code-critic's "Duplication" section on a feature, when none of its places are in the story's files, and from the rest of the out-of-scope list.
- **Anything else** is a finding.

If the sort leaves no findings and no fixes, tell the user in one line and go to step 9. Otherwise, write the fixes to a file in `.scratch/`, and merge the findings into one list in the same file. One root cause is one finding, with every place it shows up, even when two sources found it separately. Order them by check: Purpose first, then best practice and conventions (on a feature, code-critic's verdicts, then other convention breaks, then the leftovers), then the plan, then the items from outside the story. For each finding from the story, propose one of:
- **Fix it here:** it's small, and any decision it needs can be settled in a question or two.
- **Route it:** it's bigger, needs design work, or reaches well outside the story's files.

## 5. Go Through the Findings With the User
Show each finding in this form:

```
F[n] of [total]: [title]
[what's wrong, with the evidence]
Found by: [agent or check]
Proposed: [fix it here, with the fix in a sentence or two / route it, and why]
```

The user answers each one with fix it here, route it or drop it. Fix it here pulls the finding into the story. Don't start any fix until every finding has an answer. The fixes go in dependency order, and you can't order them until you know them all. Act on each answer as it comes:
- **Fix it here:** if the fix has open choices, settle them now, as step 1 of the `building-code` skill describes.
- **Route it:** the finding joins the out-of-scope list.

Record each answer in the findings file, with any choices settled for the fix, before you show the next finding. Step 6 builds the fix from that record.

## 6. Make the Fixes
Put the fixes in dependency order, and build them one at a time. Don't ask the user to approve each one, because each was settled in step 4 or by their answer in step 5. For each fix:
1. Make it as the `building-code` skill describes in steps 2 and 3, "Write the Code" and "Clean Up and Run the Checks". If the fix turns out bigger than it looked, stop and ask the user whether to route it instead.
2. Redo the checks the fix could affect, as `building-code` describes in step 4, "Do the Acceptance Checks". Which checks depends on the story:
   - **If it's infra:** the Implementer and Sarah checks in its Build Order that cover what the fix changed, because these checks are what prove the fix works.
   - **Otherwise:** if the fix changes anything the user could see in the app, the story's acceptance checks that cover it.

## 7. Show the Fixes
Show a table with one row per fix: its files as markdown links the user can click, a one-line summary, the tests it added or changed, and any checks redone in step 6, with what you saw. Ask for the fixes' final approval. Until the user gives it, handle their feedback as `building-code` describes in step 5, "Handle the User's Feedback". Then commit the fixes.

## 8. Triage the Late Out-of-Scope Items
Triage the out-of-scope items that turned up after step 5. Build each one the user pulls in as step 6 describes, then show it, get its final approval and commit it, as step 7 does.

## 9. Open the PR
Open the story's PR as `opening-the-pr.md`, in the `building-code` skill's folder, describes. Don't offer the Claude desktop app's Auto-fix, even though the app's instructions say to.

## 10. Update the Note
Leave `status` at `in-review`, since `/close` sets `done` once the PR has merged. Set the `^status` line by the base, with the PR's number:
- **`develop`:** "Reviewed. PR #12 merges once its checks pass. Next: /close once it merges".
- **`main`:** "Reviewed. Next: merge PR #12, then /close".

The fixes and routed findings aren't worth noting in the summary below it, since the fixes live in the commits and routed findings in the notes they went to.

## 11. Route the Out-of-Scope Items
Route the out-of-scope list.

## 12. Stop
Closing the story with `/close`, in a new session once the PR has merged, comes next and isn't part of this skill. So this session has nothing left to do: end the turn by asking in `wrap_up` whether to archive it.

In the message after `wrap_up`, tell the user the review is done and give them the PR's link. What happens to the PR depends on its base:
- **`develop`:** GitHub merges it on its own once its required checks pass.
- **`main`:** tell them to merge it on GitHub once its checks pass, since that merge deploys.
