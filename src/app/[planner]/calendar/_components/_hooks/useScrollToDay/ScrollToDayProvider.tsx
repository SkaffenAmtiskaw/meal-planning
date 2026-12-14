'use client';

import { type ReactNode, useMemo, useRef } from 'react';

import type { DateTime } from 'luxon';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayList } from './types';

/**
 * Lets code outside the calendar list bring a day to the top of the list on
 * screen. The list decides how it gets there, since only it knows which days
 * it draws. With no list on screen, nothing happens.
 */
export function ScrollToDayProvider({ children }: { children: ReactNode }) {
	const listRef = useRef<ScrollToDayList | null>(null);

	const value = useMemo(
		() => ({
			scrollToDay: (day: DateTime) => {
				listRef.current?.scrollToDay(day);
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
