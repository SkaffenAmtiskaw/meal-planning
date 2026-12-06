'use client';

import type { RefObject } from 'react';

import { DateTime } from 'luxon';

import { useCalendarContext } from '#calendar/_components/Calendar';
import { useTopmostItem } from '@/_hooks';

/**
 * Keeps the calendar's selected day on the day at the top of a list, whose
 * days are keyed by their ISO dates. The day keeps the selected day's time
 * zone, so it compares with the other days the calendar holds.
 */
export function useTopDaySelection(
	regionRef: RefObject<HTMLElement | null>,
	items: RefObject<ReadonlyMap<string, HTMLElement>>,
	offset: number,
): void {
	const { selectedDate, setSelectedDate } = useCalendarContext();

	useTopmostItem(regionRef, items, {
		offset,
		onChange: (key) => {
			setSelectedDate(DateTime.fromISO(key, { zone: selectedDate.zone }));
		},
	});
}
