'use client';

import { useContext, useEffect, useLayoutEffect, useRef } from 'react';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayList } from './types';

/**
 * Registers the calendar list on screen with the page's provider, so code
 * outside the list can bring a day to its top. Outside a provider nothing can
 * ask, so it does nothing.
 */
export function useRegisterScrollToDay(list: ScrollToDayList): void {
	const context = useContext(ScrollToDayContext);
	/**
	 * The list is called from click handlers, where React doesn't allow Effect
	 * Events, so its latest functions are kept here. An effect writes the ref,
	 * because React doesn't allow writing one during render.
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
			isNear: (day) => listRef.current.isNear(day),
			scrollTo: (day, behavior) => listRef.current.scrollTo(day, behavior),
			restartAround: (day, onArrive) =>
				listRef.current.restartAround(day, onArrive),
		});
	}, [context]);
}
