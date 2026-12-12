'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import type { DateTime } from 'luxon';

import { getDaysBetween } from '@/_utils/getDaysBetween';

import { getListWindow } from './getListWindow';
import type { DaySpan } from './types';

// How many days an end moves on each time the list reaches it.
const EXTEND_DAYS = 21;

interface ListRange {
	// The days the list draws, in order.
	days: DateTime[];
	// Draws another batch of days before the first day, then runs onDrawn once they're drawn.
	extendStart: (onDrawn: () => void) => void;
	// Draws another batch of days after the last day.
	extendEnd: () => void;
	// Draws every day through the given day, if the list ends before it.
	extendEndTo: (day: DateTime) => void;
	// Draws the window around the day instead, then runs onArrive once its days are drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

/**
 * The days the list draws, with the steps the latest restart and the latest
 * batch before the first day carry, to run once their days are drawn.
 */
interface RangeState extends DaySpan {
	onArrive?: () => void;
	onBatchDrawn?: () => void;
}

/**
 * Which days a calendar list draws, from a first day to a last: the window
 * around the day it opened on, with either end moved out as the list asks for
 * more days, until a restart replaces both ends. The selected day follows the
 * scroll, so a range that followed it would redraw the days on every scroll.
 * The opening day is read once instead.
 *
 * A change that has to act on its days carries a step to run once they're
 * drawn. A restart's step wins over a batch's drawn with it, so a restart
 * always lands on its day.
 */
export function useListRange(openingDay: DateTime): ListRange {
	const [range, setRange] = useState<RangeState>(() =>
		getListWindow(openingDay),
	);
	const days = getDaysBetween(range.start, range.end);
	// Steps stay in the range until another change replaces them, so each runs or is dropped only once.
	const handledSteps = useRef(new WeakSet<() => void>());

	const extendStart = useCallback((onDrawn: () => void): void => {
		setRange((current) => ({
			...current,
			start: current.start.minus({ days: EXTEND_DAYS }),
			onBatchDrawn: onDrawn,
		}));
	}, []);

	// Leaves a waiting batch's step behind, since putting back the day it held would move the list off the restart's day.
	const restartAround = useCallback(
		(day: DateTime, onArrive: () => void): void => {
			setRange({ ...getListWindow(day), onArrive });
		},
		[],
	);

	const extendEnd = useCallback((): void => {
		setRange((current) => ({
			...current,
			end: current.end.plus({ days: EXTEND_DAYS }),
		}));
	}, []);

	// Returns the same range when it already reaches the day, so React skips the redraw.
	const extendEndTo = useCallback((day: DateTime): void => {
		const target = day.startOf('day');
		setRange((current) =>
			target > current.end ? { ...current, end: target } : current,
		);
	}, []);

	// Before paint, so the changed days never show before the step scrolls.
	useLayoutEffect(() => {
		const waiting = [range.onArrive, range.onBatchDrawn].filter(
			(step): step is () => void =>
				step !== undefined && !handledSteps.current.has(step),
		);
		for (const step of waiting) handledSteps.current.add(step);
		waiting[0]?.();
	}, [range]);

	return { days, extendStart, extendEnd, extendEndTo, restartAround };
}
