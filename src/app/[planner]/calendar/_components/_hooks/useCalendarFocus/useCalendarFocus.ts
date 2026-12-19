'use client';

import { useContext } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusValue } from './types';

/**
 * Sends focus to a day on the calendar, or to a meal's card or one of its
 * buttons, or to the meal's day if that isn't drawn. Must be used within a
 * CalendarFocusProvider.
 * @throws Error if used outside of CalendarFocusProvider
 */
export const useCalendarFocus = (): Pick<
	CalendarFocusValue,
	'focusMeal' | 'focusDay'
> => {
	const context = useContext(CalendarFocusContext);

	if (context === null) {
		throw new Error(
			'useCalendarFocus must be used within a CalendarFocusProvider',
		);
	}

	return { focusMeal: context.focusMeal, focusDay: context.focusDay };
};
