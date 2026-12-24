import type { RefObject } from 'react';

// The button that starts an action on a meal, and what sends focus back after it. They travel together, so nothing that takes one can miss the other.
export type MealFocusReturn = {
	// Unset when the button isn't given the ref, or is no longer drawn.
	buttonRef: RefObject<HTMLButtonElement | null>;
	// Takes the ISO date of the meal's day, which gets focus if the meal isn't drawn.
	returnFocus: (date: string) => void;
};
