# Project Conventions
This doc is for anyone writing code in `src/`. It explains how the code is organized and the conventions it follows, with the reason for each. It assumes you know Next.js's App Router and React. A map of the repo's folders is in `docs/project_structure.md`.

# Naming Conventions
Files that Next.js names, such as `page.tsx` and `global-error.tsx`, keep the names Next.js gives them. Every other file name is camelCase, or UpperCamelCase for a React component's file, as is usual in JavaScript and TypeScript.

Except in the two kinds of file below, a file's name leaves out what its directory already says, such as `send.ts` rather than `sendInvite.ts` for the function that sends an invite, in an `invites/` directory. The directory already shows what area a file belongs to, so repeating it only makes the name longer. The two kinds of file that keep their directory's name:
- **A module's main file in a directory of its own,** such as `src/_hooks/useEditMode/useEditMode.ts`, because the directory exists to hold that one module with its tests and parts.
- **A React component's file,** such as `AuthLayout/AuthLayoutHeader.tsx`, because it shares its component's name. A component's name has to say what it is wherever the component is rendered, where its directory isn't shown.

The names a file exports are a separate choice. They're read at the call site, without the path. So an export such as `findAuthUser` keeps "Auth", which tells better-auth's users apart from the app's own.

# One Export per File
Except in the kinds of file below, each file exports one piece of code and is named for it, as "Naming Conventions" describes. The piece can be a function, a component, a hook, a constant or a schema. Types aren't pieces. They go where "Where Types Live" puts them, so a type that only the module's own test imports stays exported from the module's file. A constant that belongs to one module isn't a piece either. It's exported from that module's file, even when other code reads it, so it's found with the code that decides it and changes along with it. A reader then finds a piece by its file name, and a code review is easier when each file holds one piece. So a new piece gets a file of its own, even when it's closely tied to an existing one, such as a check on the value another function returns.

The kinds of file that export more than one piece, each for the reason given:
- **A file whose exports Next.js names,** such as a route's `GET` and `POST`, or a page's `metadata` beside the page, because Next.js looks for them there.
- **A directory's `types.ts`,** which holds the types other files import, as "Where Types Live" describes.
- **A barrel file,** which only re-exports, as "Barrel Files" describes.
- **A directory's `_constants.ts`,** which holds the constants that several of its files share and none of them owns, such as a size that a component and its button have to agree on. No one file is the place to look for such a constant, so it sits beside all of them. Coverage leaves `_constants.ts` files out (see `docs/unit_tests.md`), so logic in one would have no tests. A `_constants.ts` holds only values.

# Named Checks
A condition that stands for an idea in the app, such as whether a task is overdue, gets a name of its own, a named check, unless it already reads as that idea. A reader of `isOverdue(task)` sees the question being asked. A reader of `task.dueAt !== undefined && task.dueAt < now && !task.doneAt` has to know the data's shape to work it out. A condition that's written out at each call site can also drift, when one caller leaves out a part the others check. If code in more than one file asks the question, the check is a small function in a file of its own. That file sits beside the module that decides the data's shape, as "Where Types Live" describes, so a change to the shape finds the check nearby. If only one file asks, it can be a `const` there. A condition such as `items.length === 0` for an empty list needs no name, because a name would only repeat it.

When a change reshapes the data a named check reads, such as by merging several fields into one, what happens to the check depends on its question. If the question still makes sense, the check keeps its name and its body is rewritten for the new shape. If it doesn't, its callers move to a named check for the question they now ask, not to the condition written out. Deleting a check because its body no longer fits loses the name, and its callers get harder to read.

# Comments
A comment explains why the code is the way it is, such as the constraint it works around or the reason for a choice a reader might question. It doesn't say what the code does, because the code already says that. A comment that restates the code also has to change every time the code changes. For the same reason, a comment doesn't name other code, such as the components that call a hook. A comment that would need updating when other code changes is reworked to give the reason on its own. For example, "every view reads the list here, so they all show the same items" stays true when a view is added, where a list of the views wouldn't.

A comment longer than one line is a `/** */` block, because an editor can fold the block away. A one-line comment uses `//`.

# Imports
When the relative path would climb three or more folders, such as `../../../_utils/types`, or when an alias is shorter, import through a path alias. A reader can't tell where a long run of `../` lands without counting it, while an alias says where it points. An alias also reads the same from any file, and doesn't break when the importing file moves. The aliases are in `tsconfig.json`, such as `@/` for `src/` and `#mocks/` for `test/mocks/`.

A deeply nested folder whose files often reach each other through long relative paths can get an alias of its own, as the calendar page's folder has `#calendar/`. Without one, an `@/` path into such a folder, such as `@/app/[planner]/calendar/_components/…`, is about as long as the relative path it replaces. Such an alias's name starts with `#`, as the test aliases' names do, so Biome sorts its imports with the `@/` ones. Biome would put a name such as `@calendar/` among outside packages such as `@mantine/core`, where it reads as a package. A new alias goes in `vitest.config.ts` as well as `tsconfig.json`, because Vitest doesn't read the paths in `tsconfig.json`.

# Combining Class Names
When an element takes more than one CSS class, combine them with `clsx`, as in `className={clsx(classes.root, classes[size], className)}`, rather than joining them in a template string. `clsx` leaves out any value that's `undefined`, `null` or `false`, so an optional class, such as a `className` prop the caller may not pass, adds nothing when it's missing. In a template string, each optional class needs its own `?? ''` guard, and a missed guard puts the class `undefined` on the element. Use `clsx` even when every class is always present. An optional class added later tends to be appended to the existing ones, and in a template string that's one more guard to miss.

# Barrel Files
A barrel file only re-exports. Coverage leaves barrel files out (see `docs/unit_tests.md`), so logic in one has no tests.

A barrel never makes code available further than it already is, as "Generic vs Domain-Specific Code" below describes.

A file of server code that isn't a `'use server'` action, such as one that imports `server-only` or a package that runs only on the server, stays out of any barrel that client code imports. Client code pulls in everything a barrel re-exports, and server code there fails `pnpm build` in client code. Server code imports the file itself instead. The types other files import from it go in its directory's `types.ts`, which the barrel can re-export (see "Where Types Live" below). This interim rule holds until server-only code moves to the planned data access layer.

# Test Mocks
Shared unit-test mocks live in `test/mocks/` (see `docs/unit_tests.md`, "Shared Mocks"), never in `src/`. Coverage counts every file in `src/` as app code, so a mock there would need tests of its own.

# Generic vs Domain-Specific Code
`src/_components`, `src/_hooks` and `src/_utils` hold only generic code, meaning small, reusable pieces that know nothing about the app's domain, such as meals, planners, invites or tags. Generic code is named for what it does, such as `catchify` or `ConfirmButton`, rather than for a purpose in the app. A name tied to one use makes code look domain-specific, so the next person who needs it won't think to look in the generic folders.

The app's machinery isn't generic, even when it knows nothing about the domain. Machinery is the code that sets up and runs a part of the app, such as its connection to an outside service. A reader looking for how the app reports errors or signs users in looks for a folder named for that job, and a reader looking for a reusable piece shouldn't have to sort through the app's machinery to find it. So machinery goes where the rules below put domain code, with its job, such as error reporting or auth, treated as its domain. The PostHog error reporting is in `src/_reporting/`, and the better-auth client is in `src/_auth/`.

The rules below don't apply to two kinds of code, which stay in fixed places even when all the code using them is in one folder:
- **The theme's styling** stays in `src/_theme/` (see `docs/style_guidelines.md`, "Theme Styling Stays in the Theme").
- **Server actions, and the server-only reads that pages call,** go in `src/_actions/`, in the folder for the kind of data they read or change (see `docs/project_structure.md`).

Code that knows about the domain lives near the code that uses it, so its place shows which code depends on it. A `_`-prefixed folder's contents can be used from anywhere inside its parent folder. So where domain code goes depends on how widely it's used, in these cases:
- **If every file using it is inside one folder below `src/`,** it goes under the deepest folder that contains them all, in a `_`-prefixed folder there such as `_components`, `_hooks` or `_utils`. `TagCombobox` is used only by the recipe pages, so it belongs in `src/app/[planner]/recipes/_components/`. `Header` is used across the app's pages, so it's in `src/app/_components/`.
- **If it's used from across `src/`:**
  - **If the code that produces it has a domain folder,** it goes there as a plain file, so a reader looking at that code finds what it produces beside it. `noSessionError` holds the error `getUser` throws, and both actions and pages check for it, so it belongs beside `getUser` in `src/_actions/user/`.
  - **Otherwise,** create a src-level folder named for the code's domain, such as `src/_<domain>/`, when the first such file is written. One shared folder for all such code would be reached into from every part of the app, so where a file sits would no longer show which code depends on it.

> [!NOTE]
> The `_`-prefixed folders in `src/`, such as `_actions/`, `_auth/` and `_models/`, can each be used from anywhere in `src/`. A domain folder inside one of them, such as `_actions/sharing/`, isn't `_`-prefixed, so it has the same scope as the folder it's in. A file there is as available to a page as to another action. Only a `_`-prefixed folder nested inside it, such as `_actions/sharing/_utils/`, narrows the scope to that domain folder.

A barrel re-exports only code that its importers could already import directly, so it never widens that code's scope. Re-exporting code from a nested `_`-prefixed folder to importers outside it would hide which code depends on it.

# Where Types Live
A type lives with the module that owns it, so it's found where that code is and changes along with it. Placing types this way keeps a type from being visible further than the code that uses it, and keeps types from piling up in one file that every part of the app reaches into. Two kinds of type have fixed homes instead, described at the end.

When a type passes between modules, it belongs to the one that decides its shape. So a type that describes one module's input or output belongs to that module, and a component's input belongs to the component, even when a route builds the value it's given. `useFormFeedback` decides which states a form's `Status` can have, so the type belongs to the hook, not to `SubmitButton` and `FormFeedbackAlert`, which take it.

If only the owning module's file uses a type, it stays in that file, unexported. A module's own test doesn't count, so a type that only its test also imports stays in the module's file, exported. If other files import it, it goes in the `types.ts` of the module's directory, with the imported types of the directory's other modules, so a reader looking for a type has one file per directory to check. `PlannerMember` is what `getPlannerMembers` returns, and the settings page imports it, so it lives in `src/_actions/sharing/types.ts`.

If no single module decides a type's shape, where it goes depends on which files use it. If they're all inside one folder below `src/`, it goes in the `types.ts` of the deepest folder that contains them all. If they're spread across `src/`, it goes where "Generic vs Domain-Specific Code" puts domain code used across `src/`. For example, a page's search field, its results list and a helper that reads the URL might all pass around the same filter settings, with none of them deciding the settings' shape. The settings' type then goes in the `types.ts` of the page's folder, the deepest folder that contains all three.

The two fixed homes are for types whose home doesn't depend on who uses them. A generic helper type with no domain knowledge, such as `Optionalize`, belongs in `src/_utils/` with the other generic utilities. A database document type stays in `src/_models/` beside the Zod schema it's inferred from, so the type and the schema that checks stored data can't drift apart.

# Hooks and Their Supporting Components
Some components exist only to support a hook, such as a context provider or a Client Component wrapper that runs a hook for a Server Component. Such a component lives with its hook, in a directory named after the hook inside a `_hooks` directory. The two are only ever used together, so keeping them in one place means nobody has to search several directories for them. Other hooks built on the same context go in that directory too, because they need the same provider. Where the `_hooks` directory goes is set by "Generic vs Domain-Specific Code" above.

# Architecture
## Single Concern
Single concern is a primary concern in this codebase. Each module (component, hook, utility, action) does one job. Two jobs are separate if each can be described without mentioning the other. A job is what a module owns, such as a piece of state, a resource or a concept, not each thing callers ask of it.
- Some new behavior keeps an existing module's contract and only answers a question about what the module owns, such as whether a value it returns has loaded yet. If it fits in what the module already exports, such as a field in the value a hook returns, it extends that module, because a sibling module would be one more thing a developer has to know exists. Otherwise, such as a check on the value a function returns, it goes in a file of its own beside the module, as "One Export per File" describes.
- When new behavior is a different job, or changes the existing module's contract, such as failing where the module reports that the value hasn't loaded yet, it should be built as a new component, hook or utility, with a name that says how it differs. It should never be added to the existing module, even when that module is where the behavior is used.
- Existing code shouldn't be kept simply because it exists. If a module does more than one job, it should be refactored before anything new is built on it.

## One Home for Each Fact
Each fact the app keeps, such as which rows are selected, and each rule it applies, such as who may edit a list, has one home. The rest of the code gets it from there. When two places hold the same fact, they can disagree, and a fix to one leaves the other wrong.

To tell whether two values are one fact, ask whether a change to one makes the other wrong. For example, a list keeps which rows are selected, and its toolbar keeps how many are. Selecting another row makes the toolbar's count wrong, so they're one fact, and the toolbar should count the list's selection rather than keep its own number. A saved name and the name in its edit form look alike but are two facts: one is what's saved, and the other is what the user has typed so far. Typing doesn't make the saved name wrong, so each has its own home.

## Every New Piece Sets a Precedent
A piece that other code calls or copies, such as a hook, a component's props, a utility's signature or a new folder, shows the next developer how this kind of thing is done here. They'll reach for it, copy its shape and name the next one to match. So design it for the codebase, not only for the change that needs it, by asking three questions:
- **How does the codebase already solve this kind of problem?** Search by what the code does, not by its name, such as another skeleton or another hook that answers a question about today. If there's an existing way, follow it. If it doesn't fit, change the way on purpose, and move the code that follows the old way to the new one. Two ways of doing one thing leave the next developer to guess which to copy.
- **If the next developer copied this, would that be what we want?** The first piece of its kind, such as the app's first skeleton, becomes the pattern whether or not anyone meant it to.
- **Does it read clearly to someone who doesn't know its history?** Related pieces are read as a set that a developer picks from. So each name says when to reach for that piece, a word means the same thing in every name, and related pieces return the same kind of value. Where one part of the app hands off to another, the boundary goes where a reader would look for it, such as in a folder named for its job, because code that crosses a boundary somewhere unexpected gets missed when either side changes.

## Prefer Server Components
A component is a Server Component unless it needs something only the browser can do. A Server Component sends no JavaScript to the browser and fetches its data on the server, so the page stays small and its data arrives with it.

A component needs `'use client'` when it uses state, event handlers such as `onClick`, lifecycle logic such as `useEffect`, a browser-only API such as `localStorage`, or a hook built on any of these. (Next.js docs, Server and Client Components: "When to use Server and Client Components?") A loading state doesn't need it either: a `<Suspense>` boundary around a Server Component shows its fallback until the component's data arrives. A third-party component that needs the browser, and doesn't mark itself `'use client'`, is wrapped in a Client Component of the app's own, because it fails when a Server Component renders it.

**Keep the client boundary small:** add `'use client'` to the smallest component that needs it, not to a parent that only contains it, because everything a Client Component imports is sent to the browser too. For example, a mostly static layout with a search bar stays a Server Component, and only the search bar is a Client Component. (Next.js docs, Server and Client Components: "Reducing JS bundle size".)

## What a Server-Rendered Page Draws First
A page the server renders draws as much as it can at first paint. It guesses whether the viewer is on a phone or a desktop. For anything else it can't know, such as the viewer's day, it holds back only the parts the unknown would change. React expects the browser's first render to match what the server drew, but the server can't know some things for sure. A page that waits for the browser to learn them shows nothing at first, and one that guesses them wrong jumps when the browser corrects it.

Rather than waiting for the browser, the server guesses phone or desktop from the request's user agent, and draws the whole page in that layout, including any parts it holds back. When the guess is wrong, such as for a narrowed desktop window or a phone held sideways, the layout jumps once after the page loads. That's acceptable because wrong guesses are rare and a wrong guess changes only the page's shape. A wrong day would show the viewer wrong content, such as another day's meals, so the day is held back instead.

For any other unknown, a part of the page draws right away if the unknown wouldn't change it. Whether the unknown changes a part can depend on what it could be in that case. For example, the viewer's time zone is unknown on a device's first load. Until it's known, their day could be the UTC day or the day either side of it. The calendar's month grid comes out the same on all three unless the UTC day is the first or last of its month, so in every other case it draws right away. The week grid likewise draws right away unless the UTC day is the first or last day of its week.

> [!NOTE]
> The viewer's time zone comes from a cookie the browser saves on each load, so it's also unknown after cookies are cleared. Time zones run from UTC−12 to UTC+14, which is why the viewer's day is never more than one day from the UTC day.

A part the unknown would change is held back until the browser knows the answer. While it's held back, it shows a skeleton shaped like that part, in the layout the server guessed, so the real content replaces the skeleton without moving the page. For example, the phone agenda under the month grid lists the selected day's meals. The selected day starts on today, so the agenda shows a skeleton while the day is unknown. So does the month grid when the UTC day is the first or last of its month. A mark on a part that's already drawn, such as the today ring, needs no skeleton, because adding it moves nothing. It appears once the day is known.

Each unknown has one source, so that the server and the browser's first render get the same answer. Code that checks the screen size while rendering uses `useIsMobile()`, which starts from the server's guess and corrects itself once the browser measures the window. Code that needs the viewer's day gets it from `useToday()`. While the day is unknown, `useToday()` also gives the days it could be. Its `isKnown(period)` says whether today's day, week or month is known yet, so a part that shows only a week or month asks it rather than checking itself whether the UTC day is the first or last of that week or month. Code that runs its own media query, or reads the clock with `DateTime.now()`, gets a different answer on the server than in the browser, so the browser throws away the server's page and draws it again from scratch. A part held back until the day is known shows its skeleton while `isKnown('day')` is false, and the components it draws after that read the day from `useTodayOrThrow()`, which never gives null.

## Layers
A layer is anything that opens over the page and closes on Esc or a click outside it, such as a modal, a question that asks the user to confirm something, a phone sheet, a date picker or a dropdown. The app keeps one list of its open layers, in the order they opened, and everything that depends on what's on top reads that list. Two lists would each know only part of what's open, so one Esc could close two layers, or the snackbar could show behind the layer the user is in.

**A layer joins the list with `useLayer`, in the component that draws it.** A shared component, such as the one that draws every modal's box, joins for its callers, so code that uses one has nothing to do. If code draws a Mantine layer without a shared component, it calls `useLayer` itself:

```tsx
const FilterPanel = ({ opened, onClose, anchor, children }) => {
	const layer = useLayer({ opened, onClose });

	return (
		<Popover opened={opened} onDismiss={layer.close} {...layer.props}>
			<Popover.Target>{anchor}</Popover.Target>
			<Popover.Dropdown>
				<LayerProvider value={layer}>{children}</LayerProvider>
			</Popover.Dropdown>
		</Popover>
	);
};
```

`layer.props` puts the list in charge of the layer's Esc, outside clicks and stacking order. One Esc closes only the top layer. A click outside closes only the layer that was on top when the press began. Mantine reports that click through the component's own close prop, which is `onDismiss` for a `Popover`. The layer passes it `layer.close`, not its own `onClose`, so the click closes the layer through the list, and a close override on the layer applies to it too. A layer that opens later is drawn above the ones before it. So a layer has no Esc listener or `zIndex` of its own.

`LayerProvider` tells the content which layer it's in, so anything the content holds, as described next, applies to that layer.

**If content inside a layer needs Esc or a click before the layer gets it, the content holds that Esc or click.** A search box that clears on Esc isn't a layer, because it doesn't open over anything. It's part of the layer it's in, so it holds that layer's Esc. Which hook to call depends on what the content needs:
- **To act on Esc,** it calls `useEscapeHold(held, onEscape)`. Content that already handles Esc in a key handler on its own element leaves out `onEscape`. Pass `true` for `held` only while Esc would do something to the content, such as while the search box has text to clear. If an empty search box held Esc, pressing it would do nothing, and the layer wouldn't close.
- **To keep a stray click from closing the layer,** it calls `useOutsideClickHold(held)`. This is for content a click mustn't throw away, such as a note being edited.
- **To change what closing the layer means,** it calls `useCloseOverride(active, onClose)`. Esc and a click outside then run `onClose`. This is for a form that asks before throwing away edits. The form gets that handler, and the props for the question it opens, from `useDiscardConfirm(changed, onLeave)`. Its Close and Cancel buttons call the same handler, so every way out asks the same question.

Only the top layer's holds and override count. So with a date picker open over a form, Esc goes to the picker, whatever the form holds. Content that's on the page itself, in no layer, can call `useEscapeHold` too. It gets Esc while no layer is open, so the same content works on a page and in a modal.

**The snackbar draws inside the highest open layer that has a place for it, or on the page if none does.** A layer that covers what's under it, such as a modal, has one. A small layer, such as a popover, has none, because it's soon closed and leaves what's under it in view. So with a popover open over a modal, the snackbar stays in the modal.

> [!NOTE]
> A modal's focus trap keeps the keyboard from reaching anything outside its box, and its `aria-modal` tells a screen reader to ignore what's outside. So a snackbar left on the page would have a button the keyboard couldn't reach and a message a screen reader wouldn't read out.

To give the snackbar its place, the layer passes `showsBar` to `useLayer`, attaches `layer.boxRef` to its box and draws a `SnackbarSlot` in that box. The snackbar uses the ref to keep focus in the layer after one of its buttons is pressed, as "Where Focus Goes" below describes.

If the layer's box moves as it opens, as a sheet that slides up does, the slot takes `placement="in-flow"` and goes last in the box, below the part that scrolls. The snackbar then has its own space below the content and stays in view. Pinned, it would be placed against the box rather than the screen, as "Modals" below explains, and would cover the box's content. Otherwise, the slot takes no `placement`, and the snackbar is pinned to the bottom of the screen.

## Modals
A modal splits into three parts with separate jobs: what owns its open state, what it's opened with, and a frame that draws the content inside it. Keeping them apart lets the same content show outside a modal, and lets a modal show the latest data after a save.

**What owns a modal's open state depends on what the modal needs.** The cases, from the strongest need to the weakest:
- **If someone should be able to link to it or close it with Back,** the URL owns it. A server page reads the search params and renders the modal, as the recipes page does with `?status=edit&type=recipe&item=…`.
- **If it opens from several places on one page,** that page's modal context owns it, as `CalendarModalProvider` does on the calendar. The page renders the modal once, and every trigger opens that same one through `useCalendarModal`, so month view and week view open one meal modal. The URL could own it too, but then every open would wait on a round trip to the server.
- **Otherwise,** the button that opens it owns it, with Mantine's `useDisclosure`, as `ConfirmButton` does.

**A modal opens with an id or a starting value, never a copy of the data.** The meal modal opens with `{ mealId }`, and Add Meal with `{ initialDate }`. The modal reads the record itself from the data the page renders. A server action re-renders the page after a save, so a modal that reads from the page shows the change. A copy taken when the modal opened goes stale: a meal moved to another day would still show its old date.

That page data reaches the modal through a separate context for the data, such as `CalendarDaysProvider`, which the meal modal and the calendar's views read through `useCalendarMeals`. The modal context holds only which modal is open and what it opened with, because page data in the modal context would give that context a second job.

**The frame owns the modal's box and what happens after a save.** The frame draws the box through `ModalShell` and sets the modal's size and styles there, so they're set in one place. After a save, a URL-owned modal navigates to the same page without the modal's search params, and any other modal closes. If nothing else would show a modal's content, as with a question's message and buttons, frame and content can be one component, with a callback for each button, such as `onClose` and `onConfirm`, so its caller decides what they do. Otherwise, the content is its own component, which takes `onCancel` and `onSuccess` and never closes the modal or navigates itself. `AddMealModal` is the frame around `MealForm`, and on the recipes page `ModalWrapper` is the frame around `RecipeForm` and `BookmarkForm`.

> [!NOTE]
> Content that knows it's in a modal can't be used anywhere else, and the steps after a save end up spread between the content and its frame. `RecipeForm` shows why: a single recipe's page (`/[planner]/recipes/[recipeId]`) renders it outside any modal, inside `RecipeEditForm`, whose callbacks go back to that recipe's page.

**The header is drawn inside the frame, by the part that mounts on each open,** because that part can read state the frame can't see, such as the date a form has picked. That part is the content itself or a wrapper around it, and it draws the header through `ModalShellHeader`. The header's Close button calls its `onClose`, rather than using Mantine's `Modal.CloseButton`, so that part can ask first when there are unsaved changes. Esc and a click outside ask the same way, through `useCloseOverride`, as "Layers" above describes.

**Every modal opens with a plain fade,** so `ModalShell` takes no `transitionProps`. The snackbar (`useSnackbar`) can draw inside a modal's box, as "Layers" above describes, and any other transition would put it in the wrong place.

> [!NOTE]
> Mantine's other transitions leave a `transform` on the open box. A `position: fixed` element inside a transformed box is placed against the box rather than the screen, so the snackbar would sit at the bottom of the box rather than the bottom of the screen.

## Where Focus Goes
Focus is a keyboard or screen-reader user's place on the page, so code moves it only when leaving it alone would lose that place, or when the user asked to go somewhere else. If each feature picks its own spot, users can't predict where an action will leave them.

**If the focused element is still there after a change, and the user didn't ask to go somewhere, focus stays on it.** Pressing Next on a chart leaves focus on Next, and a snackbar message that appears doesn't take focus. If the user needs to know about the change, a live region reads it out.

**If the focused element goes away, focus goes to the nearest thing that's still there.** Without that, the browser drops the user's place. When a layer closes, focus goes back to what opened it. When the last task in a list is deleted, focus goes to the list's heading. When a pressed button is replaced by Try again, focus goes to Try again. When the user closes a snackbar message that's on the page, focus goes to what the message was about if that's on screen. Otherwise, it goes to the page's current item, such as a calendar's selected day.

**If the user asked to go somewhere, the page and focus both go there.** A control whose job is to go somewhere, such as one that opens a day in another view, is asking. So are two actions that are less obvious:
- **Moving something to another day or list, or editing it so that it moves there:** the user goes with it. A task moved to a month that isn't showing takes the calendar to that month, with focus on the task. A copy, or a new place in the same list, leaves focus where it was.
- **Undo:** the user goes to what it brought back, even if they've since scrolled or paged away. If they close the message before the Undo finishes, its result doesn't move them, because they've moved on.

Any other action, such as closing a message, leaves the page's scroll position and dates alone. A control that only pages through dates, such as Next, changes the dates but keeps focus.

**A save that finishes doesn't move focus, unless the user asked to go somewhere or has lost their place.** A save can take a while, and by then the user may be typing in a form or reading further down the page. So they're given a place when the save starts, not when it finishes. For example, choosing Delete in a menu puts focus back on the button that opened the menu. If the finished delete takes that button away while focus is still on it, the user has lost their place, and focus goes to the nearest thing that's still there.

**If a layer covers what's under it, as a modal does, focus stays inside the layer while it's open.** The keyboard and a screen reader can't reach the page behind it, as "Layers" above describes. So an Undo pressed there, or a save that finishes, doesn't move the page behind the layer. What happens once the layer closes depends on why it closed and what the user did in it:
- **If an Undo took away the item the layer belongs to,** the layer closes with the item, and the user goes to what the Undo brought back. For example, a user moves a task from Thursday to Friday, opens the task's menu sheet there and presses Undo in it. The task leaves Friday and its sheet closes, so the calendar goes to Thursday, with focus on the task.
- **If they moved something from a modal,** focus goes to what moved, rather than to what opened the modal.
- **Otherwise,** the page stays where it is, and focus goes back to what opened the layer. This holds even if an Undo pressed in the layer brought something back on another day.

> [!NOTE]
> When the user presses Undo on a message in a layer that stays open, or closes the message, focus goes back to the button that made the change. If that button isn't in the layer, focus goes to the control the layer starts on, or to the first one below the header if it doesn't set one. The header's Close button is left out, because a second press of Enter there would close the layer and lose anything typed in it.

**If the thing focus should go to isn't drawn, focus goes to the day or list it's in.** For example, if Undo brings back a task that's folded into "3 more", focus goes to that task's list.

**Apart from layers, anything that pops up over the page with a control in it, such as a snackbar with a button, joins F6, the app's one jump key.** F6 goes from the user's place to each popped-up box in turn, then back to their place, and Shift+F6 goes the other way round. No feature adds a jump key of its own, so people have one key to learn. A layer, such as a modal or a dropdown, doesn't join, because the keyboard already works in it once it's open. While a layer is open, F6 goes only to the popped-up boxes in the top one.

To join, the component that draws the box calls `useJumpPlace(active)` from `@/_jumpKey` and puts the ref it returns on the box around its controls. It passes `true` for `active` only while the box has a control to go to. Otherwise, F6 would do nothing there, and the browser wouldn't get the key either.

> [!NOTE]
> A popped-up box is drawn at the end of the page, so Tab may never reach it. In a list that loads more items as Tab moves through it, the end never comes.

How people find out that F6 goes to a control is part of designing that control, because nothing else on the page tells them. What works depends on the spot. It helps to ask whether Tab would get there anyway, and whether there's room beside it for a label. One option is `JumpKeyHint`, also from `@/_jumpKey`. It's a small F6 label that shows only while someone is using the keyboard, and a screen reader reads it as "press F6". The snackbar uses it. The label is drawn for a dark fill, so it wouldn't suit a light one as it is.

**A floating control that's always showing, such as an Add button in the corner of the screen, stays out of F6 and is drawn at its place in the Tab order.** If it joined, F6 would always have somewhere to go, so the browser would never get the key on that page. On a page that ends, the control can go at the end of the page, wherever it sits on screen. If the page has a list that keeps loading more items, the control goes before the list, because Tab never gets past the list.

A heading or region that gets focus only from code, such as a list's heading after its last task is deleted, is set up as "Focus Rings" in `docs/theme.md` describes.

On the calendar, if an action should leave the user on a meal, as after a move or an Undo, it uses `useGoToMeal`. That hook takes the calendar to the meal's day if it isn't showing, then puts focus on the meal. `useCalendarFocus` only asks for focus. Some calendar views ignore a request for a day they aren't showing, so a meal moved there would be left out of sight.

If an action should move focus but leave the calendar where it is, which hook it uses depends on the action. A save that may take the user's place away when it finishes, such as a delete, uses `useFocusIfLost`. It waits for the calendar to redraw, then moves focus only if nothing has it. Closing a message about a change uses `useKeepPlace`. Both go to the calendar's selected day if the meal's day is off screen, because some views change the days they show to reach a meal. Any other action uses `useCalendarFocus`, and first checks that the meal's day is on screen, because that hook doesn't.

Whichever hook it uses, the request for focus goes to the calendar view on screen. That view decides where focus lands, because only it knows what it's showing. Each view registers with `useRegisterCalendarFocus`. If a view doesn't register, the request does nothing.

# Planner Access in Server Actions and Reads
A server action or read that touches a planner's data, such as its meals, saved recipes, tags or members, checks the signed-in user's access before it reads or writes, unless it acts on an invite the user received, as the end of this section explains. Pages and layouts that load a planner's data count as reads. Without the check, anyone with a planner's id could read or change it.

The check is `checkAuthOrRedirect(plannerId, level)` from `@/_actions/auth/checkAuthOrRedirect`. Actions built with `defineMutation` already make it. For a signed-in caller, it returns whether they're a member of that planner with at least that access level, rather than throwing. So the caller stops unless the result's `type` is `'authorized'`. The level depends on the call:
- **Reading or managing the planner's settings, members or invites,** such as renaming it or listing its members: `'admin'`.
- **A change to the planner's content,** such as a meal: `'write'`.
- **Any other read, or leaving the planner:** `'read'`.

A signed-out caller is sent to `/` to sign in, and once they do, `/` takes them back to their last planner. Without the redirect, a member whose session ended while a page was open would see an access error, and nothing would tell them that signing in again fixes it. The check wraps `checkAuth` from `@/_actions/auth/checkAuth`, which takes the same arguments but returns `'unauthenticated'` for a signed-out caller. So `checkAuth` is only for code that handles a signed-out caller some other way.

An export from a `'use server'` file is a server action, which the browser can call with any arguments, even if the app only calls it from server code. So each one checks access itself, rather than relying on its caller to have checked.

An action on an invite the user received, such as joining a planner through it or declining it, makes no access check. The user isn't a member yet, so the check would refuse them. The invite is their permission instead. Joining uses it up only while it's unused and unexpired, and declining deletes it only if it was sent to the user's email.

# Error Reporting
Production reports its errors to PostHog. An error that's thrown and never caught reports itself, on the server through `onRequestError` in `src/instrumentation.ts` and in the browser through `posthog-js`. The code has to report only what never reaches those two. Everywhere outside production, reporting is off, so none of the calls below send anything locally or in tests.

**Caught failures.** When server code catches a failure and returns it as a value rather than throwing it, the code reports the failure only if it was unexpected. An unexpected failure, such as a failed database query or a send that Resend refused, is reported by awaiting `reportError` from `@/_reporting/reportError`. An expected one, such as a missing session, a user error from better-auth or invalid input, isn't reported. A caught error that might be `getUser`'s missing session goes to `reportUnexpectedError` from `@/_reporting/reportUnexpectedError` in place of `reportError`, which leaves out the errors that are always expected. Each report can open a PostHog issue that someone then has to look into. Browser code doesn't call `reportError`: a server action that fails has already reported on the server.

**Error boundaries.** An `error.tsx` or `global-error.tsx` reports the error it catches with `posthog.captureException` from `posthog-js`, in a `useEffect` that depends on `error`. An error a boundary catches never reaches `posthog-js`'s global handler, so without that call it goes unreported.

**The relay and `proxy.ts`.** `src/app/relay/` passes `posthog-js`'s requests on to PostHog through the app's own domain, so ad blockers don't stop them. If the app adds a `proxy.ts`, its matcher should leave out `/relay`, because a matcher that includes it runs the proxy on every request `posthog-js` sends, including its request for the PostHog script.

# Stored Data
The app stores its data in MongoDB. Each stored document's shape is defined once, as a zod schema in `src/_models/`, and its TypeScript type is inferred from that schema. With one definition, a change to a shape is one edit, and the type can't drift from the schema that writes are checked against.

**The app's code reads and writes its collections only through the data module in `src/_models/database/`.** The module owns the MongoDB client and gives out a wrapper for each collection, whose inserts and updates check what they write against the schema. So a new action gets the check without doing anything, and can't leave it out. Reads aren't checked. The few kinds of code that have to work below the schemas use the module's raw database handle instead, as described below.

> [!NOTE]
> An insert checks the whole document. An update checks each value it sets, pushes or unsets against the part of the schema at that path, and this holds for a nested path such as `'calendar.$.meals'` too. Reads skip the check because what's stored was checked on the way in, and checking it again would only let one bad document break a whole page.

**A failed check is a bug.** If the data module's check fails, the action's code is wrong, so the module throws. The error is then reported as "Error Reporting" describes, like any other unexpected failure. The check is a backstop: an action parses its own input with zod before it writes, as `addMeal` does.

**The E2E factories and the dev seed write through the same module,** so test data follows the same rules as the app's, and a test can't pass on data the app would refuse to store. The factories and the seed run outside Next.js, so the module doesn't import `server-only`. It does import `mongodb`, so it stays out of any barrel that client code imports, as "Barrel Files" describes.

**Indexes live in the data module.** Each is defined beside its collection, and the module's setup creates it. The app and the factories both run that setup, because the E2E database starts empty.

**Some code works below the schemas, through the module's raw database handle.** It's code the collection wrappers can't serve, for one of three reasons. The data it handles may not match the schemas, as with a release task that moves stored data from one shape to another, because the data doesn't match until it's moved. A library may own the data's shape, as better-auth does. Or the code may work on whole collections rather than on the app's documents, as a tool that clears a database or checks a restored backup does.

> [!NOTE]
> better-auth's setup gets the raw handle rather than a client of its own, so the app keeps one connection. Without a client, better-auth runs no transactions, which the E2E tests' standalone MongoDB server can't run.

**better-auth's data goes through `src/_auth/`.** better-auth owns its collections (`user`, `account`, `session`, `verification` and `rateLimit`) and their shape, and they keep the ObjectIds it gives them. The app never handles those ids, because it links each of its users to a better-auth user by email. App code reaches the collections only through the functions in `src/_auth/` that reach better-auth's data, so better-auth stays the only code that knows how its data is stored. Those functions use better-auth's internal adapter only through one file there, which exports a layer holding the few operations the app needs.

> [!NOTE]
> The internal adapter, `auth.$context.internalAdapter`, isn't part of better-auth's public API, so an upgrade may change it. Keeping every use in that one file means an upgrade touches only that file.

**Ids are strings.** Every `_id` in the app's own collections, and every reference to one, is a string. It's the same value in a URL, an action, a query, the database and the browser, so nothing converts an id from one form to another. A missed conversion fails quietly: MongoDB never treats a string as equal to an ObjectId, so the query just matches nothing.

**A new subdocument carries its own id.** Each stored subdocument except a calendar day has a required `_id` in its schema, with no default. Meals, dishes, saved items, tags and planner memberships are all subdocuments. The code that creates one builds it as a value of its stored type, and sets `_id` to a new id from the data module. A calendar day has no `_id`, and is found by its `date`, which is unique within a planner. A day stays when its last meal is removed, so its `meals` may be empty.

> [!NOTE]
> The driver's types don't check a value pushed onto a nested path, so building the new value as its stored type is what makes a missing id fail to compile. A zod default would fill in a new id whenever a value without one is written. Then an update that writes a whole subdocument and leaves out its `_id` would quietly give it a new one, and break whatever refers to it.

**An empty optional field is left out.** A writer never stores an optional field as `null` or `""`, so a field is either there with a value or not there at all, and code that reads it has one case to handle. Zod's `.optional()` alone accepts `""`, so an optional string's schema also rejects the empty string.

A Biome rule in `biome.jsonc` lets only the data module and the release tasks import `mongodb`. Its overrides are also the list of files that may use the module's raw database handle, so a new file that works below the schemas is added there.
