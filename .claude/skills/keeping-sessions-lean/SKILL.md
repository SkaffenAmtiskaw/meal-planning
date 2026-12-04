---
name: keeping-sessions-lean
description: How agent instructions keep each session loading only the instructions it uses. Use when creating or changing a skill or agent, or deciding what a skill reads, what it hands to a subagent or whether to split it.
user-invocable: false
---

# Keeping Sessions Lean
Each session should load only the instructions it uses, because instructions a session doesn't use still take attention from the ones it does. Agent instructions load into a session at different times:
- AGENTS.md and the memory index load into every session. The agents in `.claude/agents/` don't load AGENTS.md.
- Most skill and agent descriptions load into every session. A skill with `disable-model-invocation: true` is the exception: its description never loads, and a session runs it only when the user types its command.
- A skill's body loads on each run, and its supporting files and the files it reads load when it reads them.
- A shared-rule skill loads when a session invokes it, or when an agent preloads it or reads it.

The ways to keep a session to the instructions it uses each fit a different shape of problem:
- A rule goes where only the sessions that need it load it. The `rule-placement` skill says where each kind of rule goes, including:
  - If several skills or agents each carry out a procedure as one of their own steps, at a step most of their runs reach, it goes in a marked copy in each. Otherwise, it goes in a shared-rule skill.
  - A rule only one branch of a run needs goes in a supporting file.
- A skill or agent reads only the files its steps need, since each one loads whole, as "What a Skill Reads" describes.
- A step that reads a lot to reach a short answer goes to a subagent, as "When to Hand Work to a Subagent" describes.
- A skill whose modes share little splits into separate commands, as "When to Split a Skill" describes.
- If a skill's command goes in a `start_session` prompt, the skill leaves `disable-model-invocation: true` off. Otherwise, it can set the flag. On 2026-11-10, a `start_session` prompt reached the new session as text, so the command didn't expand, and the Skill tool refused the flagged skill.

## What a Skill Reads
A skill or agent reads a file only if one of its steps needs it, because each file it says to read loads in every run of it.

Invoking a skill, preloading it with `skills:` and reading a file with Read each load the whole file, even when a skill names only one section of the file. So when a skill or agent needs only part of a shared file:
- **If `rule-placement` lets it copy the part:** it copies the part at the step that uses it.
- **Otherwise, if the file is a shared-rule skill:** the part goes in a supporting file in that skill's folder, and the skill or agent that needs the part reads only that file, as `rule-placement` describes.
- **Otherwise,** such as for Note Conventions or a doc: these files are laid out for the people who read them, so they aren't split up for agents. If the part is one section, the skill or agent finds the section's heading with Grep, then reads from there to the next heading of the same level or higher with Read's `offset` and `limit`, so only that section loads. Otherwise, it reads the whole file.

## When to Hand Work to a Subagent
A subagent works in its own context, with its instructions in its agent file, and only its report comes back to the session that called it. If a step needs the user's answers along the way, or the session needs what the step reads, such as the files it will edit next, keep the step in the session, since a subagent can't ask the user anything. Otherwise, if the step reads a lot to reach a short answer, such as comparing a note's remaining work against the code, hand it to a subagent, so the session loads only the answer, not the step's instructions or everything it read.

## When to Split a Skill
Split a skill by mode when a run takes one of several paths chosen at its start, such as by the note's type, and the modes truly share little, so each run loads only its own mode. Each mode becomes its own command. A step more than one mode truly needs becomes a step in each of them, with its procedure placed as the `rule-placement` skill describes for a rule several skills share. To judge how much the modes share, ask of each step that looks shared whether every mode needs it as written, or whether one mode was fitted into steps written for another. A skill full of mode branches makes every run read past the steps it doesn't take, while a new command costs the user little, since the Roadmap says what to run on each story.

A SKILL.md over about 5,000 tokens, or a variant woven through many of a skill's steps, is a sign to check the skill against this section, but isn't a reason to split on its own: a long skill can do one job and a short one several, so what decides a split is how much the modes share.
