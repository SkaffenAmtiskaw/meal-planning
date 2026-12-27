This doc is a map of the repo for anyone new to it: each top-level folder, the main folders and files inside `src/`, `test/` and `e2e/`, and the separate notes repo. Each entry says what it holds and, where there is one, the doc that covers it. It assumes nothing about the project.

# .claude/
Claude Code skills, subagents and hooks
# .github/
GitHub Actions workflows, and the local action their check jobs share (see `docs/ci.md`)
# biome-plugins/
Biome lint rules written as GritQL plugins, which `biome.jsonc` loads
# docs/
project documentation, one doc for each part of the codebase or its setup
# e2e/
Playwright E2E specs, grouped in folders by feature area, with what an area's specs share in its `_helpers/` folder (see `docs/e2e_tests.md`)
## _fixtures/
Playwright support code, and what `playwright.config.ts` uses to start a run
# Notes
notes on planned work, in Obsidian-flavored Markdown, live in the `meal-planning-notes` repo beside this one. Its `Roadmap.md` is the project roadmap, with links to detailed notes (see `docs/services.md`, "The Notes Repo", for how it's kept in sync)
# postcss-plugins/
the project's own PostCSS plugins, which `postcss.config.cjs` loads, such as the one that names Mantine's breakpoints for media queries (see `docs/style_guidelines.md`, "Shared Values Are Defined Once")
# scripts/
scripts that the git hooks, the workflows and the SessionStart hook run, such as the notes vault checks, the database backups (see `docs/backups.md`) and the worktree scripts (see `docs/branching.md`). `release-tasks/` holds the one-off changes to production's data that the next release runs (see `docs/release_tasks.md`)
# seed/
`pnpm seed`, which fills the dev database with seeded users and sample data, the sign-in link server, and the script that empties a worktree's database (see `docs/seed.md`). In a story's worktree, `stories/` holds the story's data file, which git ignores and `pnpm seed <story>` loads on top of the seed
# src/
project source code
## _actions/
Next.js server actions, and the server-only reads that pages call. They're in folders by the kind of data they read or change, rather than by the page that calls them, so the actions and reads for one kind of data sit together whichever pages use them. Each data folder shares its name with the `_models/` folder that holds that data's schemas, such as `calendar/` for days and meals, so a reader finds an action's schemas under the same name. Beside them, `auth/` holds the access checks and the server-only reads of a user's sign-in details, and `_utils/` what the actions and reads share
## _auth/
better-auth's server setup, the browser client the app signs users in with, and the app's own better-auth plugins, such as the one that adds the sign-in page's rate-limited check for whether an email has an account. `users/` holds the functions that are the app's only way to reach the data better-auth stores (see `docs/project_conventions.md`, "Stored Data"). They go through the adapter in `_adapter/`
## _components/
generic React components that know nothing about the app's domain (see `docs/project_conventions.md`, "Generic vs Domain-Specific Code")
## _email/
the email senders, which send the app's emails through Resend
## _hooks/
generic React hooks, each with any component that only supports it (see `docs/project_conventions.md`, "Generic vs Domain-Specific Code" and "Hooks and Their Supporting Components")
## _jumpKey/
the app's one jump key, F6, which takes a keyboard user to what pops up over the page and back (see `docs/project_conventions.md`, "Where Focus Goes")
## _models/
the zod schemas of the stored data, and in `database/` the data module that reads and writes it (see `docs/project_conventions.md`, "Stored Data")
## _reporting/
the PostHog error reporting (see `docs/project_conventions.md`, "Error Reporting")
## _theme/
the Mantine theme, including the app's color values (see `docs/theme.md`). Theme styling stays here even when only one area uses it (see `docs/style_guidelines.md`, "Theme Styling Stays in the Theme"). Most component defaults sit in `theme.ts`. A default gets a folder of its own, `components/<Component>/`, in two cases:
- **It needs a CSS module,** such as for a hover rule the theme can't set. The folder keeps the default and its CSS module together, so everything that sets the component's look is in one place.
- **It has a branch,** such as one on the component's variant. Coverage skips the files directly in `src/_theme/`, though not its subfolders, so a branch in `theme.ts` would go uncounted. One in a subfolder counts toward the 100% coverage threshold, so it needs a test beside it (see `docs/unit_tests.md`).
## _utils/
generic utilities that know nothing about the app's domain (see `docs/project_conventions.md`, "Generic vs Domain-Specific Code")
## app/
Next.js app directory
## env.ts
environment variables typed with Zod
## instrumentation.ts, instrumentation-client.ts
error reporting setup for the server and the browser (see `docs/project_conventions.md`, "Error Reporting")
# test/
test support code shared by unit tests, E2E tests and the seed
## auth.ts
test-only better-auth instance, used by the E2E factories, `signIn` and the seed, imported through `#auth`
## builders/
unit-test data builders, imported through `#builders`
## factories/
plain functions that create test data for E2E tests and the seed, writing through the data module, and the functions that open and close the module's database connection. All are imported through `#factories/<name>`
## mocks/
reusable unit-test mocks, imported through `#mocks`
## setup.ts
unit-test setup script
## utils/
unit-test helpers, imported through `#test`
