---
name: reviewing-a-draft
description: Whether a draft of a doc or agent instruction needs a writing review, how to run the writing-reviewer agent on it, and how to handle its findings. Use before showing such a draft or naming a written change to one in a summary.
user-invocable: false
---

# Reviewing a Draft
If the user has settled the draft's exact form, or it's mechanical, skip the review. Otherwise, including each draft you revise after feedback, follow these steps, because a writer anchors on its own draft and misses where it breaks the standard.

1. If the user hasn't agreed to what the change does, show them its outline first, and wait for their answer. A review polishes the wording, so it's wasted on a direction they'd change.
2. Run the `writing-reviewer` agent. Its passes are Cuts, Structure, Clarity, Placement and The rest, and it also has a Section Check, which runs on its own. How to run it depends on the size of the change, where a small edit is a few lines in a file that otherwise stays as it is:
   - **If it's a small edit to a doc:** run it once, for the Section Check. A reviewer checking a small edit against every rule polishes its sentences and misses that it isn't needed.
   - **If it's a small edit to an agent instruction:** run it once, for all its passes, because an instruction that clashes with another sends later sessions wrong.
   - **Otherwise,** such as a new file, a rewritten section, a large edit across several sections or a whole file put under review: run it in parallel, once for each pass. On a long draft, one reviewer checking every pass catches what stands out and misses the rest. Give Cuts and Structure a second run, because one run catches their judgment calls only some of the time.

   Send each run:
   - its passes, or the Section Check
   - what the change is for
   - what the user has settled in it, so the reviewers don't report those choices as mistakes. That's only what the user decided: the choices they made themselves, and wording they were shown and approved as wording. If an agent wrote a plan, the user approving it doesn't settle what it says to write in a doc or an agent instruction.
   - which passages you changed, or which sections or files you rewrote or put under review whole
   - the path of each draft and of the file it goes in, with each draft written to a file rather than pasted, so Cuts and Structure can work out what to look for before they read it
   - for a Section Check, the path of a copy of the file from before the edit
3. Go through their findings:
   - **If fixing one needs a choice that isn't settled,** such as whether a difference from a rule kept elsewhere is deliberate, ask the user about that choice alone, then fix the text.
   - **If you agree with one,** fix the text.
   - **If you disagree with one that matters,** as AGENTS.md's "Problems You Find" describes, leave the text as it is, and when you show the change, raise the finding and why you disagree.
   - **If you disagree with a small one,** drop it.
4. If you ran the Section Check, you're done. Otherwise, if you fixed any, re-check the passages you changed, since a fix for one pass can break another's sections. If the fixes are small, use one run for all the passes, for a doc too. Otherwise, size it as step 2 describes. Send it only those passages, and say it's a re-check. Go through its findings as step 3 describes, without another re-check, because each round costs another set of reviewer runs and a re-check's fixes are small.
