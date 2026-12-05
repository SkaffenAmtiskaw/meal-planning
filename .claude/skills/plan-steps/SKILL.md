---
name: plan-steps
description: Breaks a story's approach into implementation steps. Use when a note's next step is /plan-steps.
argument-hint: "[note name]"
disable-model-invocation: true
hooks:
  PreToolUse:
    - matcher: "Edit|Write|MultiEdit|NotebookEdit"
      hooks:
        - type: command
          command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/notes-only-edits.sh'
---

Plan the implementation steps for the note **$ARGUMENTS**. When this skill ends, give the user the command for the next skill, to run in a new session, since this session's reading and draft would bloat or anchor it.

Invoke the `editing-notes` skill first, since this run changes notes.

## 1. Read the note
Read all of the note. If its status isn't `spec`, or its `^status` line doesn't say `/plan-steps` can run now, tell the user what you found and stop.

Then run `sh scripts/commits-since.sh <confirmed>` with the note's `confirmed` date, and ignore what this story's own steps built, committed or not. If anything else it lists could touch what the note builds, or you can't tell, tell the user which changes and why, send the note to `/check-drift`, and stop. Otherwise, say so in one line.

## 2. Draft the steps
Draft the steps from the note's approach, as the `writing-implementation-steps` skill describes. The approach is whatever the note settles about how to do the work, in whichever sections hold it. If the note has a `# From the Split` section, start from its draft steps. If it already has an Implementation section, this is a re-plan: plan only the remaining work, and leave steps marked ✅ Complete as they are.

If a step needs a piece the approach doesn't have:
- **If the piece is a place that clearly breaks a pattern's Convention, and its Migration Checklist doesn't list it:** add it to the checklist, in the group it belongs in, with the files that change with it. Don't ask, because the Convention already says it has to change.
- **If the piece is a place in a cleanup's scope that its Current State doesn't list, and tidying it needs no new decision:** add it to Current State, with the search that would find it, because the next re-check repeats it. Don't ask, because Current State only records what's there.
- **If the piece adds no new work and only moves work the approach already holds into a piece of its own,** such as to keep an existing module to its one job, add it to the note's approach once the user agrees.
- **Otherwise,** it's new design for the skill that settled the approach, such as `/assess` for a feature: once the user agrees, send the note to that skill, triage and route the out-of-scope list, and stop.

Then triage the out-of-scope list. An item the user pulls in goes in the step for its area, as the `writing-implementation-steps` skill describes. A piece the item needs is handled as above. If it needs a decision the user leaves for `/decide`, send the note to `/decide`, route the out-of-scope list, and stop.

Write the draft to a file for the checkers.

## 3. Have the plan checked
The cases for `hidden-story-checker`, and what to do in each:
- **If the note is a sweep:** skip it. A sweep's items are separate by design, so it would report each one as a hidden story.
- **If the draft holds the same steps the note's `# From the Split` section handed over:** skip it. Those steps were checked for hidden stories when the story was split.
- **If the user's scope decisions under Open Decisions cover all the story's work:** skip it. A scope decision records that the user kept the story whole, or kept a piece of work in it. Steps drafted from work those decisions cover don't change the answer.
- **Otherwise:** send it the notes repo's path, the note path, the draft path as the **Plan** checkpoint and, if Open Decisions records any scope decisions, the steps for the work none of them covers. If it finds one story, say so in one line. Otherwise:
  1. Put each hidden story whose Shared design is "none" on the out-of-scope list with its steps, and triage it right away. The outline the user reviews next depends on whether those steps stay. When you put one to the user, its case for leaving this story is that a smaller story is easier to review and test properly. If the user doesn't pull it in, take its steps out of the draft.
  2. If any hidden story shares design, those stories need a hub to keep the shared design whole. Send `split-checker` the notes repo's path, the note path, the draft path as the **Plan** checkpoint, the path of `hidden-story-checker`'s report and the hidden stories that share design. Then go through the split with the user as the `splitting-a-story` skill describes. If the user splits the story, copy each child's share of the draft steps, in full, into its `# From the Split` section, route the out-of-scope list, and stop, giving `/plan-steps <child name>` for each child.

Then send `plan-checker` the notes repo's path, the note path, the draft path, where the approach and source material are, and what to leave out: anything a ⚠️ Check Drift callout drops, anything the ✅ Complete steps already cover, and the hidden stories the user didn't pull in. If you agree with any findings, fix them and run it once more.

## 4. Review with the user
The user approves the plan as a whole, from its outline. The note has already settled the approach, so most of a plan holds no choice for them.

Show these in one message, ending with the approval:
1. **The outline.** Show each step's title, idea sentence and a one-line summary of its checks: a regression check ("everything looks the same as before"), the new behavior it tests, or that it has no check for the user. Mark which checks are the implementer's. In a re-plan, show what changed from the old steps. Name any place you added to the Migration Checklist or Current State in step 2.
2. **The user's choices.** If a step makes a choice that's the user's call and the user hasn't settled it yet, show that part of the step in full and say what it picks. If the order or size of the steps makes a difference to the user, such as which behavior they can try first, raise it too. If neither applies, say so in one line.
3. **Findings you disagree with.** Raise each one with why you disagree.
4. **The approval.** Ask whether the user approves the plan. If they change a step, update any other step the change affects.

## 5. Write it to the note
Once the user approves the plan, write the plan under `# Implementation`, delete any `# From the Split` section, set `status` to `ready` and the `^status` line to something like "Ready. Next: /implement Step 1", or, if its building waits on a story in `blocked-by`, "Ready. Blocked by [[A]]; then /implement Step 1".

<!-- copy: lift-waits-on-a-plan -->
Then lift the waits on this plan. Run `sh scripts/note-refs.sh "<note name>"`. In each story whose `^status` line waits on this story's plan, rewrite the line to name its next step and say its building waits on this story, as in "Next: /assess. Building waits on [[<note name>]]". The Roadmap then shows that the waiting story's planning can go ahead. Leave this story in the waiting story's `blocked-by`, because that story's building still waits until this one closes.
<!-- /copy -->

Last, route the out-of-scope list.
