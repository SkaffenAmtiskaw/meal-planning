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
	// Whether the list draws the day, anywhere between its first day and its last.
	isLoaded: (day: DateTime) => boolean;
	// Draws another batch of days before the first day, then runs onDrawn once they're drawn.
	extendStart: (onDrawn: () => void) => void;
	// Draws another batch of days after the last day.
	extendEnd: () => void;
	// Draws every day through the given day, if the list ends before it.
	extendEndTo: (day: DateTime) => void;
	// Draws the window around the day instead, then runs onArrive once its days are drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

// A step a change carries, to run once its days are drawn, and which kind of change it came with.
interface WaitingStep {
	run: () => void;
	from: 'restart' | 'batch';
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
	const [range, setRange] = useState<DaySpan>(() => getListWindow(openingDay));
	const days = getDaysBetween(range.start, range.end);
	// Set with the change that carries it, so the next render that draws a change is the one that draws it.
	const waitingStep = useRef<WaitingStep | null>(null);

	const isLoaded = (day: DateTime): boolean => {
		const date = day.startOf('day');
		return date >= range.start && date <= range.end;
	};

	const extendStart = useCallback((onDrawn: () => void): void => {
		if (waitingStep.current?.from !== 'restart') {
			waitingStep.current = { run: onDrawn, from: 'batch' };
		}
		setRange(({ start, end }) => ({
			start: start.minus({ days: EXTEND_DAYS }),
			end,
		}));
	}, []);

	// Replaces a waiting batch's step, since putting back the day it held would move the list off the restart's day.
	const restartAround = useCallback(
		(day: DateTime, onArrive: () => void): void => {
			waitingStep.current = { run: onArrive, from: 'restart' };
			setRange(getListWindow(day));
		},
		[],
	);

	const extendEnd = useCallback((): void => {
		setRange(({ start, end }) => ({
			start,
			end: end.plus({ days: EXTEND_DAYS }),
		}));
	}, []);

	// Returns the same range when it already reaches the day, so React skips the redraw.
	const extendEndTo = useCallback((day: DateTime): void => {
		const target = day.startOf('day');
		setRange((current) =>
			target > current.end ? { start: current.start, end: target } : current,
		);
	}, []);

	const drawnRange = useRef(range);
	// Before paint, so the changed days never show before the step scrolls.
	useLayoutEffect(() => {
		if (drawnRange.current === range) return;
		drawnRange.current = range;
		const step = waitingStep.current;
		waitingStep.current = null;
		step?.run();
	});

	return {
		days,
		isLoaded,
		extendStart,
		extendEnd,
		extendEndTo,
		restartAround,
	};
}
