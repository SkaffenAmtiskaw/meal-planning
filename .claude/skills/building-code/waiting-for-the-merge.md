# Waiting for the Merge
The session that opened a PR with held notes work waits for the merge and does that work itself, because it has the context and the user's approval.

These steps poll the PR, even though the Claude desktop app's instructions say never to schedule or poll CI checks. Nothing else tells the session when the PR merges, so a session that refused to poll on 2026-11-30 would have left the held notes work undone if the user hadn't stepped in. The steps, in order:

1. Run `gh pr checks <number> --watch` in the background.
2. Once the checks finish, run `gh pr view <number> --json state,mergeStateStatus`, and go by what it shows:
   - **`state` is `MERGED`:** do the held notes work. Then take the label off with `gh pr edit <number> --remove-label notes-pending`, so `held-notes-check.sh` stops naming the PR.
   - **`mergeStateStatus` is `BEHIND`:** `develop` moved since the checks ran, and the PR can't merge until it's up to date. Run `gh pr update-branch <number>`, then go back to step 1.
   - **`mergeStateStatus` is `DIRTY`:** the PR conflicts with `develop`, so it can't merge until someone resolves the conflict. Tell the user, and say that once it merges, the next session start offers `/tooling #<number>` to do the held notes work.
   - **Otherwise:** auto-merge hasn't merged it yet. If a check failed, tell the user which one the first time you see it. Then check again in a minute. A failed check usually gets fixed on the PR itself, by a rerun or by a fix from the `ci-failure` routine, and auto-merge merges the PR once its checks pass.
