# Theme
This doc is for anyone building or changing the app's UI. It describes the app's colors and what each one is for, so a new screen looks like the rest of the app. It assumes you know Mantine's theme. How a component gets its look, such as when custom CSS is fine, is in `docs/style_guidelines.md`.

The theme lives in `src/_theme/`. `colors.ts` holds the color values, including the tag palette. `theme.ts` builds the Mantine theme from them and sets most component defaults. Where the rest live is in `docs/project_structure.md`.

# The Main Colors
The app has five main colors, each kept for the uses below. Navy is the primary color, so a component that names no color is navy. White isn't one of the main colors: a design uses it for surfaces, and on a dark fill for text, focus rings and controls (see "Content on Fills"). The tag palette is separate (see "Tag Colors"), and so are the colors for deleting and for messages (see "Status Colors").

| Color | What it's for |
|---|---|
| Navy | Every control, such as links, tabs, selected controls and focus rings, but three: a main action, a control that deletes or removes something (see "Status Colors"), and a control on a dark fill (see "Content on Fills"). Also the header's background, and text, such as body text and headings |
| Ember | Main actions only |
| Forest green | The navbar, and small marks that describe a piece of content but aren't controls |
| Sage | The navbar's background, a soft fill behind a selected or current piece of content, and the label of a quiet button beside a message on a navy fill |
| Chalk | Light surfaces that need a tint, such as the sign-in card, and icons on a dark fill |

# Links Are Always Underlined
Every link is navy and underlined, which the theme's `Anchor` default sets. A link has to be told apart from the text around it by more than color, or people who can't see the difference, such as those with color blindness or low vision, can't find it. Navy is also the text color, so here the underline is the only thing that marks a link for anyone.

# Focus Rings
The focus ring is navy on every control, ember buttons included, unless the control sits on a dark fill. There a navy ring would disappear, so it's white, as "Content on Fills" describes. The theme draws the navy ring on any focusable element built on `Paper`, `Text` or a Mantine control. It draws the white one only through its `on-dark` variants. A focusable element built on none of these gets the browser's own ring. So a card or cell is built on `Paper`, and any other element that needs a ring is built on a Mantine control. A Mantine control gets Mantine's ring, drawn outside its edge. `Paper`'s theme default draws the ring inside its edge, because cards and cells can sit so close together, such as in a grid with a 1px gap, that their neighbors would hide part of a ring drawn outside the edge.

If a heading or a region of the page gets focus only from code or a link within the page, it draws no ring. The focus only marks a place there, because the heading or region isn't itself something to press. One example is the heading of a list's section, which takes focus when the section's last item is deleted. Another is the page's main region, which takes focus from a "Skip to main content" link. Such an element takes `tabIndex={-1}` and Mantine's `mantine-focus-never` class. The `tabIndex` lets it take focus while Tab skips it, and the class turns off its ring. A card built on `Paper` keeps its ring even when only code focuses it, because the theme gives every focusable `Paper` the same ring.

> [!NOTE]
> Each heading or region that draws no ring takes the class itself, because a CSS rule that turned off the ring for every `tabindex="-1"` element would also reach Mantine's menu items. They have that `tabindex` too, and the arrow keys move focus between them, so a keyboard user would lose sight of which item they're on.

# Ember Is for Main Actions
Ember marks only a button that creates or commits something, such as adding a meal or saving a new password. The theme's `cta` button variant applies it. Nothing else uses ember, including links, tabs, badges, focus rings and the calendar's day marks. It's the brightest of the main colors, so keeping it for main actions gives each screen one obvious next step.

# Status Colors
Mantine's red, green and blue are status colors, kept apart from the main colors. Red marks an error message. It also marks a control that deletes or removes something, even when it's the screen's main action, such as a recipe's Delete button or the confirm button in a delete dialog. Green marks a success message, such as the one saying a reset link was sent, and blue marks an information message. Mantine's green is brighter than forest green. It never marks the navbar or content.

Every other control is navy, or ember if it's a main action, even where red or green would look natural, such as a pair of ✓ and ✗ buttons. That way each status color always means the same thing, and a screen with nothing to delete or report shows none of them.

# Green Is for the Navbar and Content
Forest green and sage mark the navbar and content, and controls take navy. In the navbar, the items are forest green, and the active item has a forest green fill. Elsewhere, a small mark that describes a piece of content is forest green, such as the dots that show where a dish came from. A selected or current piece of content in a set, such as a day on the calendar or a row in a list, gets a soft sage fill behind it. The one exception is the ring that marks today on the calendar. It's navy so it stands apart from the selected day's sage fill, which can sit on the same date.

> [!NOTE]
> The today ring is already drawn for you, so every today ring matches. The theme's `ring` badge variant draws it around a label, such as the week view's today pill, and the `NumberMark` component draws it around a day number. Both take their width from the theme's `--ring-width` CSS variable.

Controls stay navy even where green would look natural, such as a selected tab, switch, checkbox or segmented option, or navigation within a page. Forest green next to the ember buttons reads as red and green, so a screen where green does more than mark the navbar and content starts to look like a holiday card. The one control that takes sage is a quiet button beside a message on a navy fill, for the reason "Content on Fills" gives.

# Content on Fills
Content takes a tone that contrasts with its fill, so it can be read. On a dark fill, such as the navy header or the active navbar item, text is white and icons are chalk, because the primary color would disappear there.

A badge or button on a dark fill takes one of three looks. Which one depends on whether it has to catch the eye, is a quiet button beside a message or closes a message:
- **One that has to catch the eye,** such as a count of unread items, takes Mantine's `white` variant: a white background with its number or label in the component's color, which is navy unless it sets one.
- **A quiet button beside a message,** such as Undo on a confirmation bar, takes the theme's `on-dark` button variant, with the fill as its `color`. It has no fill of its own, so it doesn't look like something people have to click. On navy its label is sage, which contrasts enough to read easily. On any other fill, such as the red failure bar, its label is white, because sage is too faint there.
- **An × that closes a message** takes the theme's `on-dark` `CloseButton` variant, which makes the × white.

> [!NOTE]
> Mantine's `Indicator`, the count badge that sits on an icon, has no `white` variant, so the theme adds one in `src/_theme/components/Indicator/`.

A control on a dark fill has a white focus ring, because a navy one would disappear there. The `on-dark` variants of the theme's `Button` and `CloseButton` draw it, and any other control on a dark fill, such as a `white` button, sets its own.

A key label on a dark fill, such as the F6 beside a confirmation bar's buttons, takes the theme's `on-dark` `Kbd` variant: white text in a soft white outline. It has no fill of its own, because Mantine's default light gray label would stand out more than the message beside it.

Content on sage is dark. Sage is a mid-tone, so light text on it is hard to read. Text on the navbar that isn't an item, such as the planner name, is navy like the rest of the app's text.

# Tag Colors
Tags, and meals on the calendar, use the tag palette of ten tinted colors, `TAG_COLORS` in `colors.ts`. Each color has a light background, dark text from the same family, and a border. A tag or a meal on the calendar carries its color's name rather than a color value. Whatever draws it looks up the parts it needs, because a filled card and a small mark use different parts. A card filled with the color, such as a meal on the month or week grid, uses all three: the background as its fill and the text on it, with the border as its edge so the card stands out from its white cell. Some small marks show a tag's or meal's own color rather than forest green, such as a stripe down the side of a list card, a day's dot or a swatch beside a title. These use the border alone, because the background is too pale to see on white at that size.

# Light Mode Only
The app has only a light mode. Its colors are chosen for light surfaces, so dark mode would need its own version of each one.
