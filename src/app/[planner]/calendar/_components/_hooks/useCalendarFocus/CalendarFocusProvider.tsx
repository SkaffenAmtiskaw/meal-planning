'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type {
	CalendarFocusStep,
	CalendarFocusView,
	MealFocusRequest,
} from './types';

/**
 * Lets code outside the calendar view send focus to a day, a meal's card or
 * one of its card's buttons. The view on screen decides where the request
 * lands, such as on the meal's day when the meal isn't drawn, and whether to
 * change the days it shows first. The request waits for the render after it,
 * so a meal that just moved is found where it is now, and a request sent as
 * the view changes goes to the new view. Requests that wait for the same
 * render all run, in the order they were made, because two saves can finish
 * together and neither may cancel the other's. Asking whether a day is on
 * screen, or for focus on the selected day, is about what the user sees now,
 * so those go to the view at once.
 */
export function CalendarFocusProvider({ children }: { children: ReactNode }) {
	const viewRef = useRef<CalendarFocusView | null>(null);
	const [waiting, setWaiting] = useState<CalendarFocusStep[]>([]);

	useEffect(() => {
		if (waiting.length === 0) {
			return;
		}
		// Takes off only the steps run here, since another can join before this update applies.
		setWaiting((steps) => steps.slice(waiting.length));
		for (const step of waiting) {
			if (viewRef.current) {
				step(viewRef.current);
			}
		}
	}, [waiting]);

	const value = useMemo(() => {
		const afterRedraw = (step: CalendarFocusStep) =>
			setWaiting((steps) => [...steps, step]);

		return {
			focusMeal: (meal: MealFocusRequest) =>
				afterRedraw((view) => view.focusMeal(meal)),
			focusDay: (date: string) => afterRedraw((view) => view.focusDay(date)),
			isDayOnScreen: (date: string) =>
				viewRef.current?.isDayOnScreen(date) ?? false,
			focusSelectedDay: () => viewRef.current?.focusSelectedDay(),
			afterRedraw,
			register: (view: CalendarFocusView) => {
				viewRef.current = view;
				return () => {
					// A view that replaced this one has already registered, so it stays.
					if (viewRef.current === view) {
						viewRef.current = null;
					}
				};
			},
		};
	}, []);

	return (
		<CalendarFocusContext.Provider value={value}>
			{children}
		</CalendarFocusContext.Provider>
	);
}
