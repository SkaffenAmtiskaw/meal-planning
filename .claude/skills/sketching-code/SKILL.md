---
name: sketching-code
description: How to show the user code that isn't written yet, such as an approach or a new piece's shape, as a sketch they can judge its architecture from. Use before showing the user proposed code.
user-invocable: false
---

# Sketching Proposed Code
Code that isn't written yet is shown to the user so they can judge its architecture: which pieces are new or changed, what each hands the next, and the few choices that could go wrong. So show it as a sketch at that level, not as the code a build would write, because real code buries the architecture under lines the user has to read past.

## What the Sketch Holds
A sketch is pseudo-code with the language's own shape, written at the level of what each line does rather than how. It holds:
- **The language's shape:** a component, a function, `const`, `if/else` and `return`, so the sketch reads like code the user already knows. Where real code would be detail, write plain words inside that shape, such as `add the recipe to Saved`. Invented notation, such as arrows for calls and outcomes, has to be decoded before the sketch can be read.
- **One line for each step the user could object to.** A call names its piece and the inputs that matter. Open up a piece's body only where the body holds a key decision, such as the order of two writes with no transaction around them.
- **Each branch that changes what the user sees or what's stored,** with its outcome in those terms, such as `go to the planner's calendar` or `invite left unused`, rather than the exact value returned.
- **A tag where each new or changed piece first appears:** `// NEW`, `// CHANGED: <what changes>`, or `// KEY DECISION` on the line that holds one. An untagged call is code the user has already seen: existing code the change doesn't touch, or a piece an earlier sketch in the conversation showed. Leave it untagged, and don't say which file it comes from.

A change that only follows from the key decisions, such as a caller moving onto a new helper or a renamed type, stays out of the sketch and gets one line after it, with no code.

Unless a line is itself a key decision, leave out imports, exports, types, return objects, error messages, error handling that only passes an error on, library and query calls, and markup the story's UI design already shows. If a new component does only what the UI design shows, name it rather than writing its markup.

For example, for a made-up change that moves a recipe from Recently Used to Saved:
```tsx
'use client';
const SaveFromRecentButton = ({ recipe }) => {        // NEW component
  const onSave = async () => {
    const outcome = await moveToSaved(recipe)
    if (outcome is saved) show the recipe at the top of Saved
    else                  show red alert under the button
  }
}

'use server';
const moveToSaved = async (recipe) => {               // NEW server action
  const user = getUser()
  if (isSaved(user, recipe)) return saved             // NEW shared helper
  add the recipe to Saved                             // KEY DECISION
  remove it from Recently Used
  return saved
}
```

## After the Sketch
Give each key decision the sketch marks a sentence or two with its reason and its cost, such as "Adding before removing means a failure leaves the recipe in both lists, never in neither." A reason in a comment arrives after the line it explains, so it goes in prose.
