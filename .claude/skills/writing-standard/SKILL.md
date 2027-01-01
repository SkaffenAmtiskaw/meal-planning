---
name: writing-standard
description: The standard for writing this repo's docs and agent instructions. Use when planning, drafting or making a change to a file in docs/, README.md, AGENTS.md, .claude/skills/ or .claude/agents/.
user-invocable: false
---

# Writing Docs and Agent Instructions
Docs (`docs/` and `README.md`) and agent instructions (AGENTS.md, skills and agents) have different readers, but they're good in the same ways. This file holds those shared qualities, and a part for each kind of file says how they apply to it and what else that kind needs. Read `docs.md` for a doc and `instructions.md` for an agent instruction, or both if a change touches both. Before you show a draft for a file this standard covers, or your summary names a change you've written to one, follow the `reviewing-a-draft` skill.

## Write for Your Reader
Before drafting, know who reads the file and what they already know, then give them what they need and nothing they don't. A file pitched at the wrong reader either leaves them guessing or buries what they need under what they already know.

Assume your reader never saw the file's earlier versions, and after a change, describe how things work now. If a reader with no history would do the wrong thing without a negative, keep it. Otherwise, cut lines about what something no longer does or why it isn't the old way, such as ones with "no longer", "instead of" or "there's no X step": they only make sense next to the old version, so they cost the reader attention and tell them nothing.

## Start from What the Reader Gets Wrong
Before you plan or draft a change to a file, read the whole section it would land in, or the whole file if it's short. Work out what a reader would get wrong, or couldn't find out, from the section as it stands. If you start from what just changed instead, such as a new case in the code, you end up recording the change whether or not a reader needs it. What to do depends on your answer:
- **If nothing:** leave the file as it is. A rule that covers a new case doesn't need to name it.
- **If a line misleads:** correct it. How depends on whether one general wording can be as plain as naming the cases:
  - **If it can:** reword the line so it's true of every case, and don't name the new case. A rule that lists its cases has to grow again at the next one, and a reader takes the list as every case there is. For example, if a doc says "a menu has no title bar" and menus on phones now have one, say what makes something need a title bar, rather than adding that phone menus are different.
  - **Otherwise:** rebuild the rule around its cases, such as in sub-bullets.
- **If something is missing:** add it, as "Read It as One Piece" describes.

If you're writing a plan that changes a file, put your answer in the plan. Leave out the cases to add, and any wording the user hasn't approved. Whoever builds the plan takes what it lists as settled, and won't ask whether a reader needs it.

## Read It as One Piece
Every file is read from start to finish, by a person as prose and by an agent as a whole, so a change has to leave it reading as one piece. A sentence that's right on its own can still make a passage hard to follow, and a file that grows by insertion turns into a pile of afterthoughts.

When you add to a file, restructure the section to take in the new text rather than wedging the text in where it happens to fit. If the addition is a separate idea, give it its own paragraph or bullet. Give a change only the length and position its point earns in the section, however much the problem behind it took to settle, because readers take a long passage or an opening line as the section's main point. Before showing a draft, reread every passage you changed from start to finish, as if seeing it for the first time.

If you're rewriting a section or a whole file, draft it from what it has to do rather than by editing the old text, then check the old version for anything a reader would go wrong without. Editing the old text keeps its structure and its lines, including the ones that don't meet this standard.

## Put the Key Points First
Open the file, and each section, with what the reader most needs: what it's for and its main point. Details, cases and background follow. A reader who stops early, or skims to find their place, still gets the point.

## Put Conditions Before Instructions
Write "If ..., do Y. Otherwise, do X." Never write "Do X." and then, in a later sentence, "Don't do X when ...". Readers act on the plain instruction before they reach the exception, and agents often miss the exception altogether. If a condition takes more than a short clause, split the instruction into its cases rather than stacking clauses ahead of it. A reader can't tell what a stack of clauses is for until they reach the instruction.

## Keep Each Sentence to One Idea
A reader should be able to follow each sentence on the first read, without going back to see what goes with what. So give each sentence one idea, and keep its verb close to its subject and object. For example, "Work out from what the file is for the list the bullets below describe" reads more easily as "Work out the list the bullets below describe. Base it on what the file is for." A sentence that packs a condition, an instruction and a reason together often breaks this. If one does, give the reason a sentence of its own. A split adds a few words but no idea. A reader who goes back pays more than those words cost, and one who reads on may act on the wrong reading.

## Say It Plainly and the Same Way Each Time
Write nothing in shorthand that only its writer understands, such as "Asks the user them". Use one term for each thing throughout, because a reader who meets a second term assumes it means something different.

## Explain Why
Give each rule or convention its reason, in a sentence or so. A reader who knows why can apply it to a case the text didn't foresee, and can tell when it no longer fits.

If the rule records a choice the user made, its reason is the one they gave. A reason you gave when you recommended the option they picked isn't theirs, because picking an option doesn't say why they picked it. So if they gave none, ask them why before you write one.

If a rule works around a limit of an agent or a tool, and the tool's own documentation doesn't state the limit, the rule's reason says the limit was seen, and when, such as "the Skill tool refused it on 2026-11-10". Tools change, and a limit written as a plain fact reads as permanent, so later sessions keep the workaround after the limit is gone.

## Use Lists Only for Separate Items
Write connected ideas as prose, and keep lists for items that truly stand apart, such as the steps of a sequence or the cases of one rule. A run of short bullets drops the words that link ideas, like "because", "so" and "unless", and leaves the reader to rebuild them.

## Say What Each List Holds
Make a list's lead-in say what its items are, such as "the steps, in order" or "the cases where you don't follow the plan, and what to do in each". A lead-in that names a task, such as "check that the plan fits:", tells the reader the items are parts of that task. If they're something else, such as the cases where you don't follow the plan, the reader may take each case for one more check.

## Order Each List for Its Reader
Put a list's items in an order the reader can use, such as the order things happen, the order the reader meets them or the most common first. In a list with no order, the reader has to read every item to find theirs, and a case that's missing or covered twice is hard to spot.

## Title-Case Headers
Headers are title-cased, as the headers in this file are. It's a slight preference, so follow it in what you write, but never treat a header's case as a reason to reject or rework a draft.
