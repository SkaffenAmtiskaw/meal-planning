import { useCallback } from 'react';

import type { DateTime } from 'luxon';

// Not from the Calendar barrel, which exports the month grid and would make a circular import.
import { useCalendarContext } from '../../CalendarContext';

// Returns a function that switches the calendar to list view with a day at the top.
export function useOpenDayInList(): (day: DateTime) => void {
	const { setSelectedDate, setViewType } = useCalendarContext();

	return useCallback(
		(day: DateTime) => {
			setViewType('list');
			// The list opens with the calendar's date at its top.
			setSelectedDate(day);
		},
		[setSelectedDate, setViewType],
	);
}
