'use client';

import { type ReactNode, useMemo, useRef } from 'react';

import type { DateTime } from 'luxon';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayList } from './types';

/**
 * Lets code outside the calendar list, such as Today and the date picker,
 * bring a day to the top of the list on screen. A day the list draws is
 * smooth-scrolled to; any other day restarts the list around it. With no list
 * on screen, as in month and week view, nothing happens.
 */
export function ScrollToDayProvider({ children }: { children: ReactNode }) {
	const listRef = useRef<ScrollToDayList | null>(null);

	const value = useMemo(
		() => ({
			scrollToDay: (day: DateTime) => {
				const list = listRef.current;
				if (!list) {
					return;
				}
				if (list.isLoaded(day)) {
					list.scrollTo(day, 'smooth');
				} else {
					list.restartAround(day, () => list.scrollTo(day, 'instant'));
				}
			},
			register: (list: ScrollToDayList) => {
				listRef.current = list;
				return () => {
					// A list that replaced this one has already registered, so it stays.
					if (listRef.current === list) {
						listRef.current = null;
					}
				};
			},
		}),
		[],
	);

	return (
		<ScrollToDayContext.Provider value={value}>
			{children}
		</ScrollToDayContext.Provider>
	);
}
