'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusView, MealFocusRequest } from './types';

/**
 * Lets code outside the calendar view send focus to a meal's card or one of
 * its card's buttons. The view on screen decides where the request lands, such
 * as on the meal's day when the meal isn't drawn, and whether to change the
 * days it shows first. The request waits for the render after it, so a meal
 * that just moved is found where it is now.
 */
export function CalendarFocusProvider({ children }: { children: ReactNode }) {
	const viewRef = useRef<CalendarFocusView | null>(null);
	const [request, setRequest] = useState<MealFocusRequest | null>(null);

	useEffect(() => {
		if (request === null) {
			return;
		}
		setRequest(null);
		viewRef.current?.focusMeal(request);
	}, [request]);

	const value = useMemo(
		() => ({
			focusMeal: setRequest,
			register: (view: CalendarFocusView) => {
				viewRef.current = view;
				return () => {
					// A view that replaced this one has already registered, so it stays.
					if (viewRef.current === view) {
						viewRef.current = null;
					}
				};
			},
		}),
		[],
	);

	return (
		<CalendarFocusContext.Provider value={value}>
			{children}
		</CalendarFocusContext.Provider>
	);
}
