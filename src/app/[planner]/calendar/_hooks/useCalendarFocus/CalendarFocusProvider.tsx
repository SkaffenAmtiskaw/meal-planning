'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import type {
	CalendarFocusView,
	MealFocusRequest,
	MealFocusTargetKind,
} from './types';

const focusTarget = (
	view: CalendarFocusView,
	target: MealFocusTargetKind,
	mealId: string,
) =>
	target === 'card' ? view.focusMealCard(mealId) : view.focusEditButton(mealId);

/**
 * Lets code outside the calendar view send focus to a meal's card or its Edit
 * button. If that isn't drawn, focus goes to the meal's day, then to the
 * fallback day, and the dates shown never change. The request waits for the
 * render after it, so a meal that just moved is found where it is now.
 */
export function CalendarFocusProvider({ children }: { children: ReactNode }) {
	const viewRef = useRef<CalendarFocusView | null>(null);
	const [request, setRequest] = useState<MealFocusRequest | null>(null);

	useEffect(() => {
		if (request === null) {
			return;
		}
		setRequest(null);
		const view = viewRef.current;
		if (view) {
			focusTarget(view, request.target, request.mealId) ||
				view.focusDay(request.date) ||
				view.focusDay(request.fallbackDate);
		}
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
