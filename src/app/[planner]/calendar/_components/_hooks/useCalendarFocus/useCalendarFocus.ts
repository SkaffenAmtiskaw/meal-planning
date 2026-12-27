'use client';

import { useContext } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusValue } from './types';

/**
 * Sends focus to a day on the calendar, or to a meal's card or one of its
 * buttons, or to the meal's day if that isn't drawn. Also says whether a day
 * is on screen, and sends focus to the selected day without moving the
 * calendar. Must be used within a CalendarFocusProvider.
 * @throws Error if used outside of CalendarFocusProvider
 */
export const useCalendarFocus = (): Omit<
	CalendarFocusValue,
	'afterRedraw' | 'register'
> => {
	const context = useContext(CalendarFocusContext);

	if (context === null) {
		throw new Error(
			'useCalendarFocus must be used within a CalendarFocusProvider',
		);
	}

	const { focusMeal, focusDay, isDayOnScreen, focusSelectedDay } = context;
	return { focusMeal, focusDay, isDayOnScreen, focusSelectedDay };
};
