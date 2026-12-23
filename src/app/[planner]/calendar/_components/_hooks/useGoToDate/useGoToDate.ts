'use client';

import { useCallback } from 'react';

import type { DateTime } from 'luxon';

import { useScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';

/**
 * Takes the viewer to a date: selects it, so the header shows it at once,
 * and brings it to the top of the list if a list is on screen. Month and week
 * view move to the date through the selection alone. It always moves the
 * calendar. To take the viewer to a meal, with focus on it, use `useGoToMeal`.
 */
export function useGoToDate(): (date: DateTime) => void {
	const { setSelectedDate } = useCalendarContext();
	const { scrollToDay } = useScrollToDay();

	return useCallback(
		(date: DateTime) => {
			setSelectedDate(date);
			scrollToDay(date);
		},
		[setSelectedDate, scrollToDay],
	);
}
