'use client';

import { useCallback, useLayoutEffect, useState } from 'react';

import type { DateTime } from 'luxon';

import { getDaysBetween } from './getDaysBetween';
import { getListWindow } from './getListWindow';
import type { ListWindow } from './types';

interface ListRange {
	// The days the list draws, in order.
	days: DateTime[];
	// Draws the window around the day instead, then runs onArrive once its days are drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

// The days the list draws, and what to run once a restart has drawn them.
interface RangeState extends ListWindow {
	onArrive?: () => void;
}

/**
 * Which days a calendar list draws, from a first day to a last: the window
 * around the day it opened on, until a restart replaces both ends. The
 * selected day follows the scroll, so a range that followed it would redraw
 * the days on every scroll. The opening day is read once instead.
 */
export function useListRange(openingDay: DateTime): ListRange {
	const [range, setRange] = useState<RangeState>(() =>
		getListWindow(openingDay),
	);
	const days = getDaysBetween(range.start, range.end);

	const restartAround = useCallback(
		(day: DateTime, onArrive: () => void): void => {
			setRange({ ...getListWindow(day), onArrive });
		},
		[],
	);

	// Before paint, so the restarted days never show before onArrive scrolls.
	useLayoutEffect(() => {
		range.onArrive?.();
	}, [range]);

	return { days, restartAround };
}
