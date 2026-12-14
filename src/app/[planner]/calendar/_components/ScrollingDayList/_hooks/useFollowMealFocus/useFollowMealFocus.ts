'use client';

import type { RefObject } from 'react';

import { DateTime } from 'luxon';

import {
	focusMealOrDay,
	type MealFocusLookups,
	useRegisterCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';
import { focusInRegion } from '#calendar/_components/_utils/focusInRegion';
import { markerSelector } from '#calendar/_components/_utils/markerSelector';
import { mealTargetSelector } from '#calendar/_components/_utils/mealTargetSelector';
import { useCalendarContext } from '#calendar/_components/Calendar';

// What a focus request needs from the list's days.
interface FollowedRange {
	// Whether the list draws the day.
	isLoaded: (day: DateTime) => boolean;
	// Draws the days around the day instead, then runs onArrive once they're drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

/**
 * A calendar list's answer to a focus request, falling back as
 * `focusMealOrDay` does. A meal on a day the list draws is focused where it
 * is, however far from the top, since focus jumps to it with no slow scroll
 * and the days scrolled through stay drawn. A meal on a day the list doesn't
 * draw takes the list there: it restarts around the day, with the day at its
 * top, and focuses the meal.
 */
export function useFollowMealFocus(
	regionRef: RefObject<HTMLElement | null>,
	range: FollowedRange,
	scrollToDay: (day: DateTime, behavior: ScrollBehavior) => void,
): void {
	const { selectedDate } = useCalendarContext();

	const lookups = (
		options: { preventScroll?: boolean } = {},
	): MealFocusLookups => ({
		focusMealTarget: (kind, mealId) =>
			focusInRegion(
				regionRef.current,
				mealTargetSelector(kind, mealId),
				options,
			),
		focusDay: (date) =>
			focusInRegion(regionRef.current, markerSelector('day', date), options),
	});

	useRegisterCalendarFocus({
		focusMeal: (request) => {
			const day = DateTime.fromISO(request.date, { zone: selectedDate.zone });
			if (range.isLoaded(day)) {
				focusMealOrDay(lookups(), request);
				return;
			}
			range.restartAround(day, () => {
				scrollToDay(day, 'instant');
				// The day stays at the top even when the meal sits low in a tall day.
				focusMealOrDay(lookups({ preventScroll: true }), request);
			});
		},
	});
}
