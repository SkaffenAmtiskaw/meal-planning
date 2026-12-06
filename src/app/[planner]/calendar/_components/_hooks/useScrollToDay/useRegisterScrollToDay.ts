'use client';

import { useContext, useEffect, useLayoutEffect, useRef } from 'react';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayList } from './types';

/**
 * Registers the calendar list on screen with the page's ScrollToDayProvider,
 * so Today and the date picker can bring a day to its top. Outside a
 * ScrollToDayProvider nothing can ask, so it does nothing.
 */
export function useRegisterScrollToDay(list: ScrollToDayList): void {
	const context = useContext(ScrollToDayContext);
	/**
	 * Today and the picker call the list from click handlers, where React
	 * doesn't allow Effect Events, so its latest functions are kept here. An
	 * effect writes the ref, because React doesn't allow writing one during
	 * render.
	 */
	const listRef = useRef(list);
	useLayoutEffect(() => {
		listRef.current = list;
	});

	useEffect(() => {
		if (!context) {
			return;
		}
		return context.register({
			canScrollTo: (day) => listRef.current.canScrollTo(day),
			scrollTo: (day, behavior) => listRef.current.scrollTo(day, behavior),
			restartAround: (day, onArrive) =>
				listRef.current.restartAround(day, onArrive),
		});
	}, [context]);
}
