'use client';

import { type RefObject, useState } from 'react';

import { DateTime } from 'luxon';

import { useCalendarContext } from '#calendar/_components/Calendar';
import { useTopmostItem } from '@/_hooks';

/**
 * Keeps the calendar's selected day on the day at the top of a list, whose
 * days are keyed by their ISO dates, and returns the day it last found
 * there. The day keeps the selected day's time zone, so it compares with the
 * other days the calendar holds.
 *
 * The returned day is a record of its own because going to a day selects it
 * before the list has scrolled there, so the selected day can be a day the
 * list doesn't show at its top yet.
 */
export function useTopDaySelection(
	regionRef: RefObject<HTMLElement | null>,
	items: RefObject<ReadonlyMap<string, HTMLElement>>,
	offset: number,
): DateTime {
	const { selectedDate, setSelectedDate } = useCalendarContext();
	const [topDay, setTopDay] = useState(selectedDate);

	useTopmostItem(regionRef, items, {
		offset,
		onChange: (key) => {
			const day = DateTime.fromISO(key, { zone: selectedDate.zone });
			setTopDay(day);
			setSelectedDate(day);
		},
	});

	return topDay;
}
