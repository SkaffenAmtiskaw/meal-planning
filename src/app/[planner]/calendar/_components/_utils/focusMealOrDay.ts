import type { MealFocusRequest } from '#calendar/_components/_hooks/useCalendarFocus';

import type { MealFocusLookups } from './types';

/**
 * Focuses the meal's target if the view draws it, else the meal's day, else
 * the fallback day. This is the usual answer to a focus request, so every view
 * lands focus in the same order unless it has a reason of its own.
 */
export const focusMealOrDay = (
	lookups: MealFocusLookups,
	request: MealFocusRequest,
): void => {
	if (lookups.focusMealTarget(request.target, request.mealId)) {
		return;
	}
	if (lookups.focusDay(request.date)) {
		return;
	}
	lookups.focusDay(request.fallbackDate);
};
