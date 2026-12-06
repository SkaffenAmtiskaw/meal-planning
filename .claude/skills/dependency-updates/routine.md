# The `dependency-updates` Routine
The routine's configuration on claude.ai (https://claude.ai/code/routines).
- **Name:** `dependency-updates`
- **Prompt:** `Run /dependency-updates on the findings described in the routine-fire-payload block.`
- **Model:** Sonnet
- **Repositories:** `meal-planning` and `meal-planning-notes`
- **Trigger:** API, called by the `start-dependency-updates` job in `.github/workflows/dependency-updates.yml`. Its URL is in the Actions secret `ROUTINE_DEPENDENCY_UPDATES_URL` and its token in `ROUTINE_DEPENDENCY_UPDATES_TOKEN`.
- **Cloud environment:** `Meal Planning Routines` (see `docs/services.md`, "The Cloud Environment"). The session uses the environment's one variable, `CLAUDE_ENV_FILE`, whose file gives it mise's Node and pnpm and the app's dummy values. It uses no other claude.ai variable and no credential.
- **Connectors:** none
