# The `production-errors` Routine
The routine's configuration on claude.ai (https://claude.ai/code/routines).
- **Name:** `production-errors`
- **Prompt:** `Run /production-errors on the PostHog issue described in the routine-fire-payload block.`
- **Model:** Sonnet
- **Repositories:** `meal-planning` and `meal-planning-notes`
- **Trigger:** API, called by the `start-production-errors` job in `.github/workflows/production-errors.yml`. Its URL is in the Actions secret `ROUTINE_PRODUCTION_ERRORS_URL` and its token in `ROUTINE_PRODUCTION_ERRORS_TOKEN`.
- **Cloud environment:** `Meal Planning Routines` (see `docs/services.md`, "The Cloud Environment"). The session uses the environment's one variable, `CLAUDE_ENV_FILE`, whose file gives it mise's Node and pnpm and the app's dummy values. It uses no other claude.ai variable and no credential, PostHog's included: the workflow holds the read key and sends the issue in the `/fire` text.
- **Connectors:** none
