import { useCallback, useEffect, useRef, useState } from 'react';

import type { DateTime } from 'luxon';

import type { ItemKeyboardProps } from './types';

// The grid's one tab stop: a day cell, or one of the items a day draws, such as a meal card.
type TabStop = { dayIndex: number; itemId?: string };

interface MoveOptions {
	// Whether focus moves to the new stop too.
	focus: boolean;
	// Leaves the page's scroll position as it is when focus moves. False by default.
	preventScroll?: boolean;
}

interface Options {
	days: DateTime[];
	// The day that starts as the grid's tab stop, or null for none yet.
	initialFocusIndex: number | null;
}

const toStop = (dayIndex: number | null): TabStop | null =>
	dayIndex === null ? null : { dayIndex };

/**
 * A calendar grid's roving tab stop over its day cells and the items inside
 * them. An item is anything in a day that can take focus, such as a meal card,
 * and its id is unique across the grid. Moving the stop can also move focus
 * there, once the render that draws it is done.
 */
export function useGridTabStop({ days, initialFocusIndex }: Options) {
	const [stop, setStop] = useState<TabStop | null>(() =>
		toStop(initialFocusIndex),
	);
	const [startedFrom, setStartedFrom] = useState({ days, initialFocusIndex });
	const dayRefs = useRef<(HTMLElement | null)[]>([]);
	const itemRefs = useRef(
		new Map<string, { dayIndex: number; element: HTMLElement }>(),
	);
	// How to focus the new stop once it's drawn, or null when focus isn't moving.
	const pendingFocus = useRef<FocusOptions | null>(null);

	// A stop left on another range's day or item would leave the grid with no tab stop.
	if (
		startedFrom.days !== days ||
		startedFrom.initialFocusIndex !== initialFocusIndex
	) {
		setStartedFrom({ days, initialFocusIndex });
		setStop(toStop(initialFocusIndex));
	}

	useEffect(() => {
		const focusOptions = pendingFocus.current;
		if (!focusOptions || stop === null) {
			return;
		}
		pendingFocus.current = null;
		const element = stop.itemId
			? itemRefs.current.get(stop.itemId)?.element
			: dayRefs.current[stop.dayIndex];
		element?.focus(focusOptions);
	}, [stop]);

	const moveTo = useCallback(
		(next: TabStop, { focus, preventScroll = false }: MoveOptions) => {
			pendingFocus.current = focus ? { preventScroll } : null;
			setStop(next);
		},
		[],
	);

	// The items a day draws, top to bottom.
	const drawnItemIds = useCallback(
		(dayIndex: number) =>
			[...itemRefs.current]
				.filter(([, item]) => item.dayIndex === dayIndex)
				.sort(([, a], [, b]) =>
					a.element.compareDocumentPosition(b.element) &
					Node.DOCUMENT_POSITION_FOLLOWING
						? -1
						: 1,
				)
				.map(([itemId]) => itemId),
		[],
	);

	// The drawn item that is or holds an element, such as a key press's target, or undefined if none does.
	const drawnItemAt = useCallback(
		(element: Node) =>
			[...itemRefs.current].find(([, item]) =>
				item.element.contains(element),
			)?.[0],
		[],
	);

	// The day a meal's card is drawn under, or undefined if it isn't drawn.
	const drawnMealDay = useCallback(
		(mealId: string) => itemRefs.current.get(mealId)?.dayIndex,
		[],
	);

	return {
		moveTo,
		drawnItemIds,
		drawnItemAt,
		drawnMealDay,
		dayTabIndex: (dayIndex: number): 0 | -1 =>
			stop?.dayIndex === dayIndex && !stop.itemId ? 0 : -1,
		dayRef: (dayIndex: number) => (element: HTMLElement | null) => {
			dayRefs.current[dayIndex] = element;
		},
		itemProps: (dayIndex: number, itemId: string): ItemKeyboardProps => ({
			tabIndex: stop?.itemId === itemId ? 0 : -1,
			ref: (element) => {
				if (element) {
					itemRefs.current.set(itemId, { dayIndex, element });
				} else {
					itemRefs.current.delete(itemId);
				}
			},
		}),
	};
}
