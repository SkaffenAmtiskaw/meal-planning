'use client';

import type { RefObject } from 'react';

import { useRegisterCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

// Focuses the first element in the region that the selector matches, and reports whether there was one.
const focusIn = (region: HTMLElement | null, selector: string): boolean => {
	const target = region?.querySelector<HTMLElement>(selector);
	target?.focus();
	return Boolean(target);
};

/**
 * Lets code outside a calendar list send focus to a meal's card, its Edit
 * button or a day in that list. Each is found by its marker on the page, so a
 * meal a save has just moved is found under its new day.
 */
export const useListFocusTargets = (
	regionRef: RefObject<HTMLElement | null>,
): void => {
	useRegisterCalendarFocus({
		focusMealCard: (mealId) =>
			focusIn(regionRef.current, `[data-meal-card="${mealId}"]`),
		focusEditButton: (mealId) =>
			focusIn(regionRef.current, `[data-edit-meal-button="${mealId}"]`),
		focusDay: (date) => focusIn(regionRef.current, `[data-day="${date}"]`),
	});
};
