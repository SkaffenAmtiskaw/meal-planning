'use client';

import { useCallback } from 'react';

import {
	type MealFocusRequest,
	useCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';
import { useCalendarContext } from '#calendar/_components/Calendar';

/**
 * Takes the user to a meal, in the view they're in: moves the calendar to the
 * meal's day if it isn't showing, then puts focus on the meal's `target`, such
 * as its card, or on its day if that isn't drawn. Use it when the user should
 * end up on a meal. To go to a date, use `useGoToDate`, which always moves the
 * calendar.
 */
export function useGoToMeal(): (
	request: Omit<MealFocusRequest, 'fallbackDate'>,
) => void {
	const { showDay } = useCalendarContext();
	const { isDayOnScreen, focusMeal } = useCalendarFocus();

	return useCallback(
		({ target, mealId, date }) => {
			if (!isDayOnScreen(date)) {
				showDay(date);
			}
			focusMeal({ target, mealId, date, fallbackDate: date });
		},
		[showDay, isDayOnScreen, focusMeal],
	);
}
