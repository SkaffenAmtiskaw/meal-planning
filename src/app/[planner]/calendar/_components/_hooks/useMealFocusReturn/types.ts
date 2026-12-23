import type { RefObject } from 'react';

import type { MealFocusRequest } from '#calendar/_components/_hooks/useCalendarFocus';

// The button that starts an action on a meal, and what sends focus back after it. They travel together, so nothing that takes one can miss the other.
export type MealFocusReturn = {
	// Unset when the button isn't given the ref, or is no longer drawn.
	buttonRef: RefObject<HTMLButtonElement | null>;
	// Takes the meal's day and the day to try if the meal isn't there.
	returnFocus: (days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>) => void;
};
