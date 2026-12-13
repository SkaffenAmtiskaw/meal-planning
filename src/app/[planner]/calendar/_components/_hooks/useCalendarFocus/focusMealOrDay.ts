import type { MealFocusLookups, MealFocusRequest } from './types';

/**
 * Focuses the meal's target if the view draws it, else the meal's day, else
 * the fallback day, and reports whether it focused anything. This is the usual
 * answer to a focus request, which a view registers unless it has its own.
 */
export const focusMealOrDay = (
	lookups: MealFocusLookups,
	request: MealFocusRequest,
): boolean =>
	lookups.focusMealTarget(request.target, request.mealId) ||
	lookups.focusDay(request.date) ||
	lookups.focusDay(request.fallbackDate);
