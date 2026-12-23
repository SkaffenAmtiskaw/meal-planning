# Settling the Overall Design
How to settle the overall design with the user when `architecture-reviewer` finds that the story needs a different one.

1. **Show the choice.** Check the reviewer's case against the code first. Then look under `# Open Decisions`, in the note and in any note it embeds. If the user already turned down the design the reviewer proposes, and the case shows nothing they didn't know then, keep the design they chose, treat it as the one settled in step 3 of `/assess`, and go on to step 4. Otherwise, in one message, show the user:
   - **The problem,** with the case that shows it. If something goes wrong in the app, say what. If the design is hard to follow, name the usual way it departs from, and what a developer would misread or have to work out.
   - **The design you recommend,** sketched as the `sketching-code` skill describes, but only how it solves the problem and which part of the app is responsible for what.
   - **The other options** that pass the tests in `.claude/skills/settling-a-decision/real-options.md`, each with what it costs later. Say what building on today's design would cost, even if it isn't a good option, because it's what the others are weighed against.
   - **What it reaches:** the existing code that changes and the other stories it affects.

   Ask which design they want.
2. **Record the answer.** Under `# Open Decisions`, write the question with its answer, so later agents don't propose what the user turned down:
   ```
   - What's the overall design for <what the story depends on>?
     - **Decided YYYY-MM-DD:** <the design>. <their name>'s call<: their reason, if they gave one>.
       - Rejected: <option> - <one-line reason>
   ```
3. **Settle where the change is made.** If the design they picked changes only what this story needs, go on to step 4 of `/assess`. Otherwise, ask whether the change should be its own story, which this one would wait on:
   - **If they keep it in this story:** go on to step 4 of `/assess` once you've recorded that under `# Open Decisions`. The record stops later steps from offering to split it off:
     <!-- copy: scope-decision-record -->
     ```
     - Keep <the work> in this story?
       - **Decided YYYY-MM-DD:** yes. <their name>'s call<: their reason, if they gave one>.
     ```
     <!-- /copy -->
   - **Otherwise:** finish the run with these steps, in order:
     1. Write the confirmed behaviors in the note's `# Requirements`, so the next `/assess` starts from them.
     2. Put the new story on the out-of-scope list with the design they picked. Add each smaller problem from the reviewer's report as an item of its own. Then triage and route the list. An item the user pulls in becomes one or more behaviors in `# Requirements`.
     3. Add the new story to this note's `blocked-by`, and update its `^status` line.
     4. Stop, and give the user the new story's next command to run in a new session.
