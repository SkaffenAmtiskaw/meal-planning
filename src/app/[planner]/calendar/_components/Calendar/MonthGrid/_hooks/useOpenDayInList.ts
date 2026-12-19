import { useCallback } from 'react';

import type { DateTime } from 'luxon';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';

// Not from the Calendar barrel, which exports the month grid and would make a circular import.
import { useCalendarContext } from '../../CalendarContext';

// Returns a function that switches the calendar to list view with a day at the top, and focus on the day.
export function useOpenDayInList(): (day: DateTime) => void {
	const { setSelectedDate, setViewType } = useCalendarContext();
	const { focusDay } = useCalendarFocus();

	return useCallback(
		(day: DateTime) => {
			setViewType('list');
			// The list opens with the calendar's date at its top.
			setSelectedDate(day);
			// The month grid goes away, and would take focus with it.
			focusDay(day.toISODate() as string);
		},
		[setSelectedDate, setViewType, focusDay],
	);
}
