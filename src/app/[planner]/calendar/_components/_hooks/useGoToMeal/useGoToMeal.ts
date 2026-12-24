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
 * end up on a meal, not just on a date, because it leaves the calendar alone
 * when the meal's day is already showing.
 */
export function useGoToMeal(): (request: MealFocusRequest) => void {
	const { showDay } = useCalendarContext();
	const { isDayOnScreen, focusMeal } = useCalendarFocus();

	return useCallback(
		(request) => {
			if (!isDayOnScreen(request.date)) {
				showDay(request.date);
			}
			focusMeal(request);
		},
		[showDay, isDayOnScreen, focusMeal],
	);
}
