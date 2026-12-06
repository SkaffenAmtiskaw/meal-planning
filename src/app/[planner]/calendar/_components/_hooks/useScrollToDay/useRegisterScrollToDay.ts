'use client';

import { useContext, useEffect, useEffectEvent } from 'react';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayList } from './types';

/**
 * Registers the calendar list on screen with the page's ScrollToDayProvider,
 * so Today and the date picker can bring a day to its top. Outside a
 * ScrollToDayProvider nothing can ask, so it does nothing.
 */
export function useRegisterScrollToDay(list: ScrollToDayList): void {
	const context = useContext(ScrollToDayContext);
	// Effect events, so each call reaches the list's latest days.
	const isLoaded = useEffectEvent(list.isLoaded);
	const scrollTo = useEffectEvent(list.scrollTo);
	const restartAround = useEffectEvent(list.restartAround);

	useEffect(() => {
		if (!context) {
			return;
		}
		return context.register({
			isLoaded: (day) => isLoaded(day),
			scrollTo: (day, behavior) => scrollTo(day, behavior),
			restartAround: (day, onArrive) => restartAround(day, onArrive),
		});
	}, [context]);
}
