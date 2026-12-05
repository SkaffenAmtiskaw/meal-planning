---
name: splitting-a-story
description: How to take the user through splitting off the hidden stories hidden-story-checker found, and apply the split they approve. Use when hidden-story-checker reports hidden stories while planning a story.
user-invocable: false
---

# Splitting a Story
`hidden-story-checker` has found stories hidden in this one. The calling skill gives the checkpoint: **Behaviors**, with the confirmed behavior list, or **Plan**, with the path to the draft steps. The steps, in order:
1. **Which to split off.** Ask about each hidden story in turn. Show its name and scope, and why it passes the test, from the **Passes the test because** line in `hidden-story-checker`'s report. Make the case for splitting it off: a smaller story is easier to review and test properly. Record each hidden story the user keeps under the note's `# Open Decisions`, as below. Later runs skip the hidden-story check while the note's scope decisions cover all the story's work.
   <!-- copy: scope-decision-record -->
   ```
   - Keep <the work> in this story?
     - **Decided YYYY-MM-DD:** yes. <their name>'s call<: their reason, if they gave one>.
   ```
   <!-- /copy -->
   If the user keeps every one, skip the rest of these steps.
2. **The proposal.** Send `split-checker` the notes repo's path, the note path, the checkpoint, the path of `hidden-story-checker`'s report and the hidden stories the user split off.
3. **Leftovers and moves.** Raise anything under Unclaimed, and ask whether the original, one of the new stories or no story takes it. Then ask whether each move to an existing story goes ahead.
4. **The original.** Say whether it becomes a hub, from the report's **Hub** line. If it doesn't, show the scope it narrows to, and wait for the user to approve or change it.
5. **Each new story.** Show what it takes, what blocks it and which design sections it embeds or takes, and wait for the user to approve or change it. If a change moves something to another new story, update that story before you get to it.
6. **Apply.** Once the user has settled steps 3 to 5, apply the note changes from the report, with their answers. Create the new stories first, then rewrite the original, then update the links in other notes, so no link ever points to a note that doesn't exist yet. Write each new story's Roadmap line in the words the report gives. Then make sure each new story's `# From the Split` section is complete, since its next session starts from it. What that takes depends on the checkpoint:
   - **At the Behaviors checkpoint:** check that it holds the story's full share of the confirmed behaviors, including any changes the user made in step 5.
   - **At the Plan checkpoint:** copy in the full text of the draft steps the report names for it.
