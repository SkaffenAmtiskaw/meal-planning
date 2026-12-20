'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type { CalendarFocusView, MealFocusRequest } from './types';

// What was asked for last. One slot holds both kinds, so a newer request replaces an older one of either kind.
type FocusRequest =
	| { kind: 'meal'; meal: MealFocusRequest }
	| { kind: 'day'; date: string };

/**
 * Lets code outside the calendar view send focus to a day, a meal's card or
 * one of its card's buttons. The view on screen decides where the request
 * lands, such as on the meal's day when the meal isn't drawn, and whether to
 * change the days it shows first. The request waits for the render after it,
 * so a meal that just moved is found where it is now, and a request sent as
 * the view changes goes to the new view. Asking whether a day is on screen, or
 * for focus on the selected day, is about what the user sees now, so those go
 * to the view at once.
 */
export function CalendarFocusProvider({ children }: { children: ReactNode }) {
	const viewRef = useRef<CalendarFocusView | null>(null);
	const [request, setRequest] = useState<FocusRequest | null>(null);

	useEffect(() => {
		if (request === null) {
			return;
		}
		setRequest(null);
		if (request.kind === 'meal') {
			viewRef.current?.focusMeal(request.meal);
		} else {
			viewRef.current?.focusDay(request.date);
		}
	}, [request]);

	const value = useMemo(
		() => ({
			focusMeal: (meal: MealFocusRequest) => setRequest({ kind: 'meal', meal }),
			focusDay: (date: string) => setRequest({ kind: 'day', date }),
			isDayOnScreen: (date: string) =>
				viewRef.current?.isDayOnScreen(date) ?? false,
			focusSelectedDay: () => viewRef.current?.focusSelectedDay(),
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
