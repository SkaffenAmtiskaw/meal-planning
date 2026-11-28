# Branching and Releases
This guide is for you, working on the project through Claude Code sessions in the Claude desktop app. It says how branches, worktrees, PRs, releases and hotfixes work here, and what you do at each point. Agents read it too, for the flow around their work. What an agent does at each point is in its skill. It assumes you know what a git branch and a PR are, and that planned work lives as notes in the `meal-planning-notes` repo (see "Notes" in `docs/project_structure.md`).

The short version: planning runs in the main checkout, which always sits on the latest `develop`. Every change to the code is made in a worktree session on its own branch, and reaches `develop` through a PR whose checks passed. Once a goal is finished, a release merges `develop` into `main`, which deploys.

"How It Fits Together" explains the setup. The sections after it walk through each kind of work, and the last one covers what to do when something goes wrong.

# How It Fits Together
## Branches
There are four kinds of branch, each with its own job:
- **`develop`** is where finished work collects. It's the default branch on GitHub, and every story branch starts from it.
- **`main`** is production. Vercel deploys every merge into it. You merge each PR into it yourself, so every deploy is your click.
- **`feature/<generated name>`** holds one story, `/tooling` change or other piece of work, from start to finish. The desktop app names it when it makes the worktree.
- **`hotfix/<slug>`** holds an urgent fix, cut from `main`, so the fix ships without anything else that's on `develop`.

GitHub's rulesets on `develop` and `main` refuse a direct push to either branch, and a PR can't merge while any of its required checks fails. The one exception is the back-merge, which brings a hotfix from `main` into `develop` (see "A Hotfix"). The rulesets' settings and reasons are in `docs/services.md`, "The Rulesets on `develop` and `main`".

## Checkouts
The main checkout is the `meal-planning` folder itself. It stays on `develop` and is never edited, so the SessionStart hook can fast-forward it to the latest `develop` at every session start. Planning skills, such as `/shape`, `/plan-steps` and `/close`, run there and edit only notes. Notes live in their own repo and are never branched. A skill that changes code doesn't run there: it starts a worktree session that runs the same command, and links it.

A worktree is a second folder checked out from the same repo, on its own branch. The desktop app makes each one in `.claude/worktrees/<name>`, inside the main checkout, and the SessionStart hook sets it up (see "What Each Session Start Does"). Each worktree gets a slot from 1 to 5, which gives it its own ports, hostname and database, so two worktrees can run the app side by side without touching each other's data or sign-in. The slot's URLs and database are in `docs/seed.md`, "Worktrees".

A worktree session loads its skills and hooks from the main checkout. So a change to a skill reaches worktree sessions once its PR merges into `develop` and the next session start fast-forwards the main checkout.

## What Each Session Start Does
At the start of every local session, the SessionStart hook runs four scripts, in order. Their messages appear in the session, and the agent passes on anything that needs you:
1. **`sync-develop.sh`** fetches from GitHub. In a worktree whose branch has no commits of its own and no uncommitted changes, it fast-forwards the branch to the latest `develop`, or `main` on a `hotfix/` branch. That way a new session starts from the latest merge, even if the app cut its branch from an older fetch of `develop`. Then, if the main checkout is on `develop` with no uncommitted changes, it fast-forwards the main checkout and runs the release tasks on the `test` database (see `docs/release_tasks.md`, "The Dev Database"). It updates the main checkout even from a worktree session, because worktree sessions load their skills and hooks from it (see "Checkouts").
2. **`held-notes-check.sh`** names each merged PR that still has held notes work (see "Work Outside a Story").
3. **`worktree-setup.sh`**, in a worktree, copies the main checkout's `.env.local` if the worktree has none, trusts its `mise.toml`, updates mise and the tools `mise.toml` declares, and installs its dependencies, which also installs the pre-commit hook.
4. **`worktree-slot.sh`**, in a worktree, gives it a slot if it has none, and prints the new slot's URLs and database.

# A Story
These are the points where you act, from planning to cleanup:
1. **Plan in the main checkout.** `/shape`, `/decide`, the design skills and `/plan-steps` all run there.
2. **Start the first build session in a new worktree.** In the Code tab, pick the `meal-planning` folder with the project folder control under the prompt box, turn on **Worktree**, and run `/implement <note>`, or `/infra-build <note>` for an infra story. The app makes the branch, and puts it in a new folder or one an archived session handed on. The hook sets the worktree up and prints its slot.
3. **Review and approve each step.** Each skill first merges `develop` into the branch. That way the branch picks up other merged work, including any hotfix, while conflicts are still small. If the merge is clean, the skill commits it. If it conflicts, the skill stops and resolves it with you. Then it builds the step, and you review the changes. The skill then asks for the step's final approval, and approving commits the step.
4. **Run each later step in the same session.** When a step is committed, the session renames itself to show the next step, such as "Implement - Drop Mongoose (Step 5)", so its title in the sidebar tells you where the story stands. It gives you that step's command, such as the next `/implement` or `/final-review`, and clears its conversation. Type the command there when you're ready, now or after a break. "Resume previous session" brings back the step before's conversation. Keeping the story in one session stops its steps from nesting under each other in the sidebar. It also keeps every step in the session that made the worktree, which is the only session that can edit the worktree's `.claude/` folder.
5. **Get the PR opened.** Tweaks and sweeps are kinds of story small enough to skip the review step. If the story is one of them, `/implement` opens the PR at its last step. Otherwise, run `/final-review` in the story's session, as step 4 describes. It reviews the branch's own changes. Once you've given its fixes their final approval, which commits them, it merges in the latest `develop`, pushes the branch and opens a PR into `develop`, titled with the story's name, with auto-merge on. Then the session offers to archive itself, which frees its worktree for the next session (see "Freeing a Worktree"). GitHub squashes the PR into `develop` once its checks pass.
6. **Run `/close` in the main checkout once the PR has merged.** It checks on GitHub that the PR merged, then marks the story done and closes its note.

## Opening an Existing Worktree
To carry on with a story, open its session in the sidebar. Its title names the next step's skill, the note and the step. If the story's session was archived, reopen it from the Archived list. Reopening it checks its branch out again in a new worktree. If the session was deleted but the worktree is still there, ask any session, such as one in the main checkout, to start a new one in the worktree. Name the story rather than the folder:

> Start a session in the worktree for <story>, with no new worktree, that runs `/implement <note>`.

The session finds the worktree from its branch name, which the app often builds from the first session's command, and from the titles of the sessions already in it. If more than one worktree matches, it asks you which. The project folder control can't do this, because the app lists each worktree under the `meal-planning` project rather than as a folder of its own.

The new session opens in the worktree's folder, on its branch, and appears in the sidebar for you to open. Its folder and branch show it's in the right one.

Several sessions can use one worktree, but only one at a time should edit code or commit. They share one folder and one git index, so two at once would mix their changes and commits.

## Checking a Worktree's App in the Browser
The `running-the-app` skill opens the worktree's own URLs, on its own host and ports. In a worktree, you sign in through the seed's sign-in links, or through the sign-in form with an email and the dev password (see `docs/seed.md`). Google sign-in and One Tap work only on `localhost:3000` and production, since those are the only origins Google's OAuth client accepts.

# Work Outside a Story: `/tooling` Changes, Quick Fixes and Other Work
Work outside a story also gets its own worktree session, branch and PR. Start it as you would a story's first session, with **Worktree** on. Once you've given the change its final approval, which commits it, the session merges in the latest `develop`, pushes the branch and opens a PR into `develop` with auto-merge. Then, once it has nothing left to do, it offers to archive itself, which frees its worktree for the next session.

Some `/tooling` changes come with notes work that has to wait for the merge, such as a Roadmap edit. Notes aren't branched, so an edit made earlier would record the change as done before it reaches `develop`. The PR lists that work under "Held until the merge" and carries the `notes-pending` label. The session waits for the merge, does the work, takes the label off and then offers to archive itself.

If a session ends before its held notes work is done, the merged PR still carries `notes-pending`, so `held-notes-check.sh` names it at each session start. The agent then offers you a new session in the main checkout that runs `/tooling #<PR>`. The new session does the work the PR lists and takes the label off. If the first session is still in the sidebar, archive it, since its work has moved to the new one.

A quick fix can also go through GitHub's web editor. Edit the file on `develop`, choose **Create a new branch for this commit and start a pull request**, and turn on auto-merge on the PR.

# A Hotfix
A hotfix is an ordinary bug story, built on a branch from `main` instead of `develop`, so its fix reaches production without waiting for a release. Its Roadmap line ends with `🔥 Hotfix: <reason>` and sits first in Next. You add 🔥 yourself. The `production-errors` routine also adds it, in the narrow cases its skill sets out.

Each skill that investigates, builds or reviews a 🔥 story first checks that its session is on a `hotfix/` branch holding nothing from `develop` that isn't on `main`. A branch cut from `develop` would carry unreleased work into `main`, whatever it's named. If the session isn't on such a branch, the skill makes a hotfix worktree from `main` and moves the work to a new session there. It makes the worktree itself because the app names a new worktree's branch with your branch prefix, `feature/` (see `docs/services.md`, "The Desktop App's Branch Prefix"), and a hotfix's branch has to start with `hotfix/`.

The steps, in order:
1. **Run `/investigate <note>` where you usually would,** such as in the main checkout. It makes a `hotfix/<slug>` worktree from `main` in `.claude/worktrees/hotfix-<slug>`, starts a session there that runs `/investigate <note>`, and links it. Open that session from the link or the sidebar. Its hook copies `.env.local` into the worktree, installs its dependencies and gives it a slot.
2. **Run the rest of the bug's skills there:** once `/investigate` finishes, `/plan-steps`, `/implement` and `/final-review`. On a `hotfix/` branch, each skill merges in `main` rather than `develop`. The release freeze doesn't hold up a hotfix, since it covers only `develop`.
3. **Merge the PR yourself.** `/final-review` opens it into `main` without auto-merge. Once its checks pass, merge it with a merge commit, which deploys. A production fix PR that a routine opens into `main` takes the same path from here.
4. **Let the back-merge bring it into `develop`.** When `main` has commits that `develop` lacks, `back-merge.yml` merges `main` into `develop` and pushes. That keeps the next release from undoing the fix. Any story branch still open picks it up at its next session's merge of `develop`.
5. **Run `/close`** in the main checkout.

# A Release
A release ships one finished goal. While it's under way, the release freeze lets only the release's own audits and fixes change `develop`, so nothing unaudited ships. The points in a release, in order, and what you do at each:
1. **The goal's last story closes,** and its line on the Roadmap shows `Next: /finish-goal`.
2. **Run `/finish-goal <goal>` in the main checkout.** You confirm which audits apply and each one's scope. It writes a story for each audit, marks the goal ` · releasing`, which starts the freeze, and puts up a **New session** card for each audit.
3. **Start each audit's card.** `/audit-release` runs the audit and goes through its findings with you, and each finding you keep becomes a fix story. Run the two in-app audits (UX and accessibility) one after another, since they share the main checkout's server and database. Each fix goes through the story steps above.
4. **Once the audits and fixes have closed,** the goal's line shows `Next: /ship-goal`.
5. **Run `/ship-goal <goal>` in the main checkout.** It checks that nothing is left undone, goes through the goal's Done When with you, closes out the goal note and opens the PR from `develop` into `main`, named after the goal, without auto-merge. The PR's description lists the goal's After Deploy checks and the release's tasks, which are the one-off changes to production's data in `scripts/release-tasks/` (see `docs/release_tasks.md`). If a task runs before the merge, the session first has you take a backup by hand and walks you through that task.
6. **Merge the PR,** which deploys, takes a backup of production's database (see `docs/backups.md`) and ends the freeze. If the release has tasks that run after the merge, the session waits for that backup and walks you through each one. Then it walks you through any After Deploy checks. Once the tasks have run, it puts up a **New session** card that deletes them, and the code that handled the data's old shape, through a PR.
7. **Run `/roadmap` in a new session,** which makes the next goal the building goal.

# Freeing a Worktree
A worktree's folder outlives its session. When you archive a session, the app keeps the session's worktree, slot and all, and hands it to the next new session, which checks out its own branch there. So archiving is what frees a worktree and its slot for new work. Each worktree session offers to archive itself once it has nothing left to do, since only the session knows when that is. For most, that's right after it opens its PR. A session that still has work once the PR merges, such as held notes work or an infra step's checks that need its code on `develop`, offers once that work is done. If a story's session is still open when `/close` runs, `/close` offers to archive it. You can also archive a session in the sidebar whenever you like.

If the worktree has uncommitted changes when you archive its session, the app keeps it for that session rather than handing it on. To keep the changes, reopen the session and commit them: to its branch if its PR is still open, or to a new branch for a new PR if it has merged. Otherwise, ask a session to discard the worktree.

A hotfix's worktree is made with git rather than by the app, so archiving doesn't free it. Once the hotfix's story is closed, `/close` removes it. If the hotfix's session is still open, `/close` asks whether to archive it first, and removes the worktree only if you agree.

# When Something Goes Wrong
Each entry is a failure you might meet, grouped by when it comes up, with what happens and what you do.

## Starting a Session
**A worktree's install fails,** such as when a merge leaves the lockfile out of date. The hook prints the error into the session. Until it's fixed, the worktree has no dependencies, and commits skip the pre-commit checks. Once the lockfile is right, have the session run `pnpm install`.

**All five slots are taken.** The hook says so, and the new worktree has no ports or database, so it can't run the app. Archive a session whose work is done, then start the work in a new session. The app hands the new session the archived session's worktree, slot and all.

**A story's worktree is missing or broken,** such as when its folder was deleted. Ask a session to rebuild it on the story's branch. It first checks the old worktree for uncommitted changes and tells you of any, since removing it loses them. Then it removes the old worktree, or clears git's record of one whose folder is gone, makes a new one on the same branch with `git worktree add .claude/worktrees/<name> <branch>`, and starts a session there. The branch, its commits and its PR carry over, since only the folder is new.

**A skill stops because a release is under way.** Only the release's audits, their fixes and any gaps `/ship-goal` found may be built until the release PR merges into `main`. The work waits for the next goal. A hotfix isn't held up, since the freeze covers only `develop`.

**A session's merge of `develop` (or `main`, on a hotfix) conflicts.** The skill stops before its step and resolves the conflict with you. Once you approve the resolution, it commits the merge and carries on.

## Building
**A worktree's port is taken by something else.** `pnpm dev` fails rather than move to another port, since the worktree's URLs and sign-in links are tied to its slot's ports. `running-the-app` tells you what's on the port. Stop that process, or find the worktree it belongs to.

**A push to `develop` or `main` is refused.** Both branches take changes only through a PR, from your account and from a routine alike. Push the work to its own branch and open a PR instead.

## The PR
**A check fails on a story's or `/tooling` change's PR.** Auto-merge waits. The `ci-failure` routine starts a session, which you'll find under **Routines** in the sidebar. That session looks into the failure and opens a fix PR into the story's branch. Merge that fix PR once its checks pass. The story's PR then runs its checks again, and auto-merge goes ahead once they pass.

**A PR says it's out of date with `develop`.** Another PR merged since its checks ran, and the `develop` ruleset holds every PR to the latest `develop`. Click **Update branch** on the PR, or ask a session to run `gh pr update-branch <number>`. The checks run again, and auto-merge goes ahead once they pass.

**An archived session's worktree has uncommitted changes.** The app keeps it for that session rather than handing it to the next one, so its slot stays held. What to do is in "Freeing a Worktree".

## After the Merge
**`/close` says the PR hasn't merged.** Wait for the PR to merge, then run `/close` again. A failed check or an out-of-date branch can hold the merge up (see "The PR").

**A session ends before its held notes work is done.** The `notes-pending` label stays on the merged PR, and the next session start offers you a session that does the work. "Work Outside a Story" says more.

## Hotfixes and Releases
**The back-merge fails with a conflict.** It pushes nothing, so the hotfix isn't on `develop` yet. Until it is, `/finish-goal` and `/ship-goal` won't start. Bring it back by hand in a worktree session, as `docs/ci.md`, "Back-Merge", describes.

**`/roadmap` won't start the next goal.** A PR from `develop` into `main` is still open, so the release hasn't shipped. Merge it, then run `/roadmap` again.
