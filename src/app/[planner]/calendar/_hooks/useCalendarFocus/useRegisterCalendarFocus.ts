'use client';

import { useContext, useEffect, useRef } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusView } from './types';

/**
 * Registers the calendar view on screen with the page's calendar focus, so
 * code outside the view can send focus into it. Outside a
 * CalendarFocusProvider nothing can ask for focus, so it does nothing.
 */
export function useRegisterCalendarFocus(view: CalendarFocusView): void {
	const context = useContext(CalendarFocusContext);
	// Read when focus is asked for, so the view's latest days and cards are used.
	const viewRef = useRef(view);
	viewRef.current = view;

	useEffect(() => {
		if (!context) {
			return;
		}
		return context.register({
			focusMealCard: (mealId) => viewRef.current.focusMealCard(mealId),
			focusEditButton: (mealId) => viewRef.current.focusEditButton(mealId),
			focusDay: (date) => viewRef.current.focusDay(date),
		});
	}, [context]);
}
