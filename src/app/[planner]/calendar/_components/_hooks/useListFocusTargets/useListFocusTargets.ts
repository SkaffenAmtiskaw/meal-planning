'use client';

import type { RefObject } from 'react';

import { markerSelector } from '#calendar/_components/_utils/markerSelector';
import type { FocusMarker } from '#calendar/_components/_utils/types';
import {
	type MealFocusTargetKind,
	useRegisterCalendarFocus,
} from '#calendar/_hooks/useCalendarFocus';

// The marker each kind of meal target carries in a list.
const TARGET_MARKERS: Record<MealFocusTargetKind, FocusMarker> = {
	card: 'mealCard',
	editButton: 'editMealButton',
	moreButton: 'moreMealButton',
};

// Focuses the first element in the region that the selector matches, and reports whether there was one.
const focusIn = (region: HTMLElement | null, selector: string): boolean => {
	const target = region?.querySelector<HTMLElement>(selector);
	target?.focus();
	return Boolean(target);
};

/**
 * Lets code outside a calendar view send focus to a meal's card, one of its
 * card's buttons or a day inside the view's region. Each is found by its
 * marker on the page, so a meal a save has just moved is found under its new
 * day.
 */
export const useListFocusTargets = (
	regionRef: RefObject<HTMLElement | null>,
): void => {
	useRegisterCalendarFocus({
		focusMealTarget: (kind, mealId) =>
			focusIn(regionRef.current, markerSelector(TARGET_MARKERS[kind], mealId)),
		focusDay: (date) => focusIn(regionRef.current, markerSelector('day', date)),
	});
};
