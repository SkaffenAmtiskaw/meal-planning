# The Accessibility Audit
Check the release's screens in the running app against WCAG 2.2 AA.

The steps, in order:
1. **The screens:** from the note's scope, list the screens and flows the release adds or changes. Work them out from the pages, components and actions in the range's diff. Check that each page, layout and component the diff adds or changes is reached by a screen on the list.
2. **The app:** start it and sign in as the `running-the-app` skill describes.
3. **Your checks:** on each screen, at desktop size and with the `mobile` preset, check each WCAG 2.2 AA success criterion the browser tools can show, such as keyboard reach and order with visible focus, accessible names, and contrast from computed styles. For the criteria about zoom, text size and reflow, check at the sizes "Screen Sizes and Zoom" in `docs/style_guidelines.md` says the app is designed for. Record each failure with the success criterion it breaks.
4. **The screen reader:** on each screen and flow, at desktop and phone sizes, run Guidepup's virtual screen reader through a throwaway Playwright script in `.scratch/`. The script opens the sign-in link, then calls `startScreenReader` from `e2e/_fixtures/screenReader.ts` and goes through the flow. Record each announcement that's missing a name, role or state, and each change the user isn't told about, with the success criterion it breaks. Use Playwright rather than the browser pane, because on 2026-11-28 Claude Code's auto-mode check refused importing the reader from unpkg into the pane's page.
5. **The user's checks:** for anything the tools can't show, walk the user through it one screen at a time, saying what they should see.
6. **Stop:** stop the servers as `running-the-app` describes.
