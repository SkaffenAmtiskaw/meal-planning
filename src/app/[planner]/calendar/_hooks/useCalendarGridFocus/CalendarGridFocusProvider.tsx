'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import type { GridFocus, MealFocusTarget } from './types';

/**
 * Lets code outside the calendar grid send focus to a meal's card. If the card
 * isn't drawn, focus goes to the meal's day, then to the fallback day, and the
 * month or week shown never changes. The request waits for the render after
 * it, so a meal that just moved is found where it is now.
 */
export function CalendarGridFocusProvider({
	children,
}: {
	children: ReactNode;
}) {
	const gridRef = useRef<GridFocus | null>(null);
	const [request, setRequest] = useState<MealFocusTarget | null>(null);

	useEffect(() => {
		if (request === null) {
			return;
		}
		setRequest(null);
		const grid = gridRef.current;
		if (grid) {
			grid.focusMeal(request.mealId) ||
				grid.focusDay(request.date) ||
				grid.focusDay(request.fallbackDate);
		}
	}, [request]);

	const value = useMemo(
		() => ({
			focusMeal: setRequest,
			register: (grid: GridFocus) => {
				gridRef.current = grid;
				return () => {
					// A grid that replaced this one has already registered, so it stays.
					if (gridRef.current === grid) {
						gridRef.current = null;
					}
				};
			},
		}),
		[],
	);

	return (
		<CalendarGridFocusContext.Provider value={value}>
			{children}
		</CalendarGridFocusContext.Provider>
	);
}
