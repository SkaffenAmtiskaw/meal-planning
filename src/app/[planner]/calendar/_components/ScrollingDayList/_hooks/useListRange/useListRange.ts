'use client';

import { useCallback, useLayoutEffect, useState } from 'react';

import type { DateTime } from 'luxon';

import { getDaysBetween } from '@/_utils/getDaysBetween';

import { getListWindow } from './getListWindow';
import type { DaySpan } from './types';

// How many days the end moves on each time the list reaches it.
const EXTEND_DAYS = 21;

interface ListRange {
	// The days the list draws, in order.
	days: DateTime[];
	// Draws another batch of days after the last day.
	extendEnd: () => void;
	// Draws every day through the given day, if the list ends before it.
	extendEndTo: (day: DateTime) => void;
	// Draws the window around the day instead, then runs onArrive once its days are drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

// The days the list draws, and what to run once a restart has drawn them.
interface RangeState extends DaySpan {
	onArrive?: () => void;
}

/**
 * Which days a calendar list draws, from a first day to a last: the window
 * around the day it opened on, with its end moved later as the list asks for
 * more days, until a restart replaces both ends. The selected day follows the
 * scroll, so a range that followed it would redraw the days on every scroll.
 * The opening day is read once instead.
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

	// Leaves the restart's onArrive behind, so drawing more days never runs it again.
	const extendEnd = useCallback((): void => {
		setRange(({ start, end }) => ({
			start,
			end: end.plus({ days: EXTEND_DAYS }),
		}));
	}, []);

	/**
	 * Returns the same range when it already reaches the day, so React skips
	 * the redraw. Like extendEnd, it leaves a restart's onArrive behind.
	 */
	const extendEndTo = useCallback((day: DateTime): void => {
		const target = day.startOf('day');
		setRange((current) =>
			target > current.end ? { start: current.start, end: target } : current,
		);
	}, []);

	// Before paint, so the restarted days never show before onArrive scrolls.
	useLayoutEffect(() => {
		range.onArrive?.();
	}, [range]);

	return { days, extendEnd, extendEndTo, restartAround };
}
