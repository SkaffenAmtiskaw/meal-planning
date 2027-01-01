# Style Guidelines
This doc is for anyone building or changing the app's UI. It explains which screen sizes the app is designed for and how a component gets its look, and assumes you know Mantine. The colors, and what each one is for, are in `docs/theme.md`.

The UI is built from Mantine components and hooks, used the way Mantine's docs describe, and custom styling is kept to a minimum. A Mantine component already handles theming, accessibility and its states. Custom code that works around one has to copy that work, and can break when Mantine changes.

# Screen Sizes and Zoom
The phone layout is designed to work at 320px wide and up, including in the short windows that desktop browser zoom makes, such as 640 × 340 (a laptop at 200%) or 320 × 256 (a 1280 × 1024 window at 400%). In those windows, a header or bar pinned to the screen can cover most of the content.

The app isn't designed for a phone browser's own page zoom, such as iPhone Safari's at 200%, which makes the page about 201px wide. WCAG, the accessibility standard, asks for layouts to work down to 320px wide, and no narrower.

# Changing How a Component Looks
A style change goes in the first of these places that can make it:
1. **The Mantine theme,** in `src/_theme/`, if the change applies everywhere the component appears.
2. **A custom variant** registered in the theme, if only some uses need it.
3. **A CSS module,** if neither of those can make the change.

A Mantine `Button` or `ActionIcon` gets its hover colors from its variant and color. A CSS module that styles one leaves the hover colors to them. A hover color set in the module, even one taken from a theme variable, stays fixed when the theme's colors or the variant change, so the button drifts from every other button with the same variant and color.

Custom CSS, whether a rule in a CSS module or an inline style, gets a one-line comment directly above it that names what the design needs and why Mantine can't provide it, as in "The theme's Anchor default underlines dish links, but Mantine props cannot set the underline's color, thickness and offset, so those live here." Without the comment, the next reader can't tell a deliberate workaround from one that Mantine would now handle. A comment that says only what the CSS does, such as "keeps the footer from shrinking", leaves them to guess whether Mantine could have done it.

# Theme Styling Stays in the Theme
Everything the theme sets lives in `src/_theme/`: color values and ramps, component defaults and the CSS modules those defaults use. It stays there even when only one area of the app uses it. Custom styling is kept to a minimum, and with the theme's styling all in one place, anyone can see how much the app changes Mantine's look and notice when that grows. The `SAGE` constant, for example, is used only by the navbar's default in `theme.ts`, and it stays in `src/_theme/colors.ts` with the other colors. A component's own CSS module isn't part of the theme, so it stays beside its component, as `DayRow.module.css` does.

# Colors Come From the Theme
A component or CSS module takes each color from the theme: a theme color by name, or its CSS variable, such as `var(--mantine-color-navy-5)`. A hex code written into a component doesn't change when the palette does, so the screen drifts away from the rest of the app. The hex values belong only in `src/_theme/colors.ts`. For a tint or shade of a theme color, Mantine provides color functions.

# Shared Values Are Defined Once
When several places have to agree on a value, such as a size, an offset or a breakpoint, the value is defined once. Every place that uses it reads it by name, including the place where the number was first written. A number copied by hand keeps its old value when the original changes, and nothing shows that it's wrong. A name also tells the next reader why the value is there. Colors are one such value, and the section above covers where they're defined.

A value worked out from shared values names them, rather than holding the result. Say a list leaves room under its last row for a toolbar pinned to the bottom of the screen. It leaves `calc(var(--toolbar-height) + 10px)`, not `58px`, so the room grows when the toolbar does.

Where a value is defined depends on who defines it and, for a value the app adds, on what reads it:
- **A value Mantine defines,** such as a breakpoint, comes from Mantine. TypeScript uses `theme.breakpoints.sm`. A CSS module's media query names a breakpoint with a custom media name, such as `@media (--mantine-sm-and-below)`, because a media query can't read a CSS variable. The build defines four names for each breakpoint: `--mantine-sm-and-below` and `--mantine-sm-and-above` include the breakpoint's own width, while `--mantine-below-sm` and `--mantine-above-sm` leave it out.
- **A width a container query reads** is a named container condition, because a container query can't read a CSS variable or a custom media name. It's defined in a `containerConditions.cjs` in the folder where "Generic vs Domain-Specific Code" in `docs/project_conventions.md` puts it, `postcss.config.cjs` lists that file, and a CSS module reads it as `@container card (--card-wide)`. A layout that switches on it lives in a CSS module, because a Mantine responsive prop, such as `SimpleGrid`'s `cols`, is set in TypeScript and can't read a name the build defines. A condition worked out from another's width goes in the same file, as the note after this list describes.
- **A value the app adds and CSS across the app reads** is a CSS variable in the theme's `cssVariablesResolver`. A CSS module can't import a TypeScript constant, but TypeScript can use a CSS variable by passing its name as a string, so the variable is one definition that both can read.
- **Any other value the app adds** is defined where "Generic vs Domain-Specific Code" in `docs/project_conventions.md` puts domain code, which depends on how widely it's used. If several files share it and none of them owns it, it goes in their folder's `_constants.ts`, as "One Export per File" there describes.

> [!NOTE]
> The build reads Mantine's default breakpoints, because the PostCSS config can't load the app's theme. If the theme overrides a breakpoint, change it in `postcss-plugins/mantineCustomMedia.cjs` too, or CSS modules will switch at a different width from the rest of the app.

> [!NOTE]
> A container condition worked out from another condition's width names that width, as any worked-out value does. Both conditions go in one conditions file, which names the shared width once and builds both from it. Say a card's panel switches layout 4em past the width where the card does: `const cardWide = '30em'` gives `--card-wide` as `` `(width >= ${cardWide})` `` and `--card-panel-wide` as `` `(width >= calc(${cardWide} + 4em))` ``. If the worked-out condition also adds widths a container query can't read by name, such as a CSS variable or a Mantine spacing value, they go in as one number added to the shared width, with a comment listing its parts. Nothing in the build can read those widths where they're defined, so the comment tells the next reader what to recheck when one of them changes.

For example, the pinned toolbar's height is defined once in the theme. The toolbar reads it for its height, and the list reads it to leave room under its last row:

```ts
// src/_theme/cssVariablesResolver.ts
'--toolbar-height': '48px',
```

```tsx
<Affix position={{ bottom: 0 }} h="var(--toolbar-height)">
	…
</Affix>

<Stack pb="calc(var(--toolbar-height) + 10px)">
	…
</Stack>
```
