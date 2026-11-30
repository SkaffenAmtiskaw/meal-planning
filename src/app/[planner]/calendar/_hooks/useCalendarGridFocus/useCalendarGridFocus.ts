'use client';

import { useContext } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import type { CalendarGridFocusValue } from './types';

/**
 * Sends focus to a meal's card on the calendar grid, or to its day if the card
 * isn't drawn. Must be used within a CalendarGridFocusProvider.
 * @throws Error if used outside of CalendarGridFocusProvider
 */
export const useCalendarGridFocus = (): Pick<
	CalendarGridFocusValue,
	'focusMeal'
> => {
	const context = useContext(CalendarGridFocusContext);

	if (context === null) {
		throw new Error(
			'useCalendarGridFocus must be used within a CalendarGridFocusProvider',
		);
	}

	return { focusMeal: context.focusMeal };
};
