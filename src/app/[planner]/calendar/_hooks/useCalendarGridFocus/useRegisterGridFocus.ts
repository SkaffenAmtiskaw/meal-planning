'use client';

import { useContext, useEffect, useRef } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import type { GridFocus } from './types';

/**
 * Registers the grid on screen with the page's grid focus, so code outside the
 * grid can send focus into it. Outside a CalendarGridFocusProvider nothing can
 * ask for focus, so it does nothing.
 */
export function useRegisterGridFocus(grid: GridFocus): void {
	const context = useContext(CalendarGridFocusContext);
	// Read when focus is asked for, so the grid's latest days and cards are used.
	const gridRef = useRef(grid);
	gridRef.current = grid;

	useEffect(() => {
		if (!context) {
			return;
		}
		return context.register({
			focusMeal: (mealId) => gridRef.current.focusMeal(mealId),
			focusDay: (date) => gridRef.current.focusDay(date),
		});
	}, [context]);
}
