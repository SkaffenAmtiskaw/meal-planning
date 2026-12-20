'use client';

import { useContext, useEffect, useLayoutEffect, useRef } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusView } from './types';

/**
 * Registers the calendar view on screen with the page's calendar focus, so
 * code outside the view can send focus into it. Outside a
 * CalendarFocusProvider nothing can ask for focus, so it does nothing.
 */
export function useRegisterCalendarFocus(view: CalendarFocusView): void {
	const context = useContext(CalendarFocusContext);
	/**
	 * Read when focus is asked for, so the view's latest days and cards are
	 * used. An effect writes the ref, because React doesn't allow writing one
	 * during render.
	 */
	const viewRef = useRef(view);
	useLayoutEffect(() => {
		viewRef.current = view;
	});

	useEffect(() => {
		if (!context) {
			return;
		}
		return context.register({
			focusMeal: (request) => viewRef.current.focusMeal(request),
			focusDay: (date) => viewRef.current.focusDay(date),
			isDayOnScreen: (date) => viewRef.current.isDayOnScreen(date),
			focusSelectedDay: () => viewRef.current.focusSelectedDay(),
		});
	}, [context]);
}
