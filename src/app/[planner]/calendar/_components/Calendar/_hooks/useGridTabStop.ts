import { useCallback, useEffect, useRef, useState } from 'react';

import type { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

import type { MealKeyboardProps } from './types';

// The grid's one tab stop: a day cell, or one of the meal cards a day draws.
type TabStop = { dayIndex: number; mealId?: string };

interface Options {
	days: DateTime[];
	// The day that starts as the grid's tab stop, or null for none yet.
	initialFocusIndex: number | null;
}

const toStop = (dayIndex: number | null): TabStop | null =>
	dayIndex === null ? null : { dayIndex };

/**
 * A calendar grid's roving tab stop over its day cells and meal cards. Moving
 * the stop can also move focus there, once the render that draws it is done.
 * While the grid shows, it registers with the page's calendar focus, so code
 * outside the grid can send focus to a meal's card or a day.
 */
export function useGridTabStop({ days, initialFocusIndex }: Options) {
	const [stop, setStop] = useState<TabStop | null>(() =>
		toStop(initialFocusIndex),
	);
	const [startedFrom, setStartedFrom] = useState({ days, initialFocusIndex });
	const dayRefs = useRef<(HTMLElement | null)[]>([]);
	const mealRefs = useRef(
		new Map<string, { dayIndex: number; element: HTMLElement }>(),
	);
	const focusPending = useRef(false);

	// A stop left on another range's day or meal would leave the grid with no tab stop.
	if (
		startedFrom.days !== days ||
		startedFrom.initialFocusIndex !== initialFocusIndex
	) {
		setStartedFrom({ days, initialFocusIndex });
		setStop(toStop(initialFocusIndex));
	}

	useEffect(() => {
		if (!focusPending.current || stop === null) {
			return;
		}
		focusPending.current = false;
		const element = stop.mealId
			? mealRefs.current.get(stop.mealId)?.element
			: dayRefs.current[stop.dayIndex];
		element?.focus();
	}, [stop]);

	const moveTo = useCallback((next: TabStop, { focus }: { focus: boolean }) => {
		focusPending.current = focus;
		setStop(next);
	}, []);

	// The meal cards a day draws, top to bottom.
	const drawnMealIds = useCallback(
		(dayIndex: number) =>
			[...mealRefs.current]
				.filter(([, card]) => card.dayIndex === dayIndex)
				.sort(([, a], [, b]) =>
					a.element.compareDocumentPosition(b.element) &
					Node.DOCUMENT_POSITION_FOLLOWING
						? -1
						: 1,
				)
				.map(([mealId]) => mealId),
		[],
	);

	useRegisterCalendarFocus({
		focusMealTarget: (kind, mealId) => {
			// The grids draw only the card, with no buttons on it.
			const card = kind === 'card' ? mealRefs.current.get(mealId) : undefined;
			if (card) {
				moveTo({ dayIndex: card.dayIndex, mealId }, { focus: true });
			}
			return card !== undefined;
		},
		focusDay: (date) => {
			const dayIndex = days.findIndex((day) => day.toISODate() === date);
			if (dayIndex !== -1) {
				moveTo({ dayIndex }, { focus: true });
			}
			return dayIndex !== -1;
		},
	});

	return {
		stop,
		moveTo,
		drawnMealIds,
		dayTabIndex: (dayIndex: number): 0 | -1 =>
			stop?.dayIndex === dayIndex && !stop.mealId ? 0 : -1,
		dayRef: (dayIndex: number) => (element: HTMLElement | null) => {
			dayRefs.current[dayIndex] = element;
		},
		mealProps: (dayIndex: number, mealId: string): MealKeyboardProps => ({
			tabIndex: stop?.mealId === mealId ? 0 : -1,
			ref: (element) => {
				if (element) {
					mealRefs.current.set(mealId, { dayIndex, element });
				} else {
					mealRefs.current.delete(mealId);
				}
			},
		}),
	};
}
