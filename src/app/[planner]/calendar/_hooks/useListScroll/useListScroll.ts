'use client';

import { useLayoutEffect, useRef } from 'react';

import type { ScrollToItem } from '@/_hooks';

import { useCalendarContext } from '../../_components/Calendar';

/**
 * Smooth-scrolls a calendar list to the day of each jump, such as Today or a
 * date picked in the header. A jump to a day the list doesn't hold puts back
 * the selected day it had before, which is the day at the top.
 */
export function useListScroll(
	scrollTo: ScrollToItem<string>['scrollTo'],
): void {
	const { selectedDate, setSelectedDate, jump } = useCalendarContext();
	// A jump made before the list opened is already where it opens, so it isn't replayed.
	const lastJumpId = useRef(jump?.id);
	const previousDay = useRef(selectedDate);

	// Before paint, so the header never shows a far date the list can't scroll to.
	useLayoutEffect(() => {
		if (jump && jump.id !== lastJumpId.current) {
			lastJumpId.current = jump.id;
			if (!scrollTo(jump.date.toISODate() as string, 'smooth')) {
				setSelectedDate(previousDay.current);
				return;
			}
		}
		previousDay.current = selectedDate;
	}, [jump, scrollTo, selectedDate, setSelectedDate]);
}
