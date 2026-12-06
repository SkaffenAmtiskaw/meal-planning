'use client';

import { useCallback, useLayoutEffect, useState } from 'react';

import type { DateTime } from 'luxon';

import { getListWindowDates } from './getListWindowDates';

interface ListRange {
	// The days the list draws, in order.
	days: DateTime[];
	// Whether the list draws the day.
	isLoaded: (day: DateTime) => boolean;
	// Draws the window around the day instead, then runs onArrive once its days are drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
}

// The day the window is drawn around, and what to run once a restart has drawn it.
interface ListWindow {
	anchor: DateTime;
	onArrive?: () => void;
}

/**
 * Which days a calendar list draws: the window around the day it opened on,
 * until a restart moves it. The selected day follows the scroll, so a window
 * that followed it would redraw the days on every scroll. The opening day is
 * read once instead.
 */
export function useListRange(openingDay: DateTime): ListRange {
	const [listWindow, setListWindow] = useState<ListWindow>({
		anchor: openingDay,
	});
	const days = getListWindowDates(listWindow.anchor);

	const isLoaded = (day: DateTime): boolean => {
		const isoDate = day.toISODate();
		return days.some((loaded) => loaded.toISODate() === isoDate);
	};

	const restartAround = useCallback(
		(day: DateTime, onArrive: () => void): void => {
			setListWindow({ anchor: day, onArrive });
		},
		[],
	);

	// Before paint, so the restarted window's first day never shows before onArrive scrolls.
	useLayoutEffect(() => {
		listWindow.onArrive?.();
	}, [listWindow]);

	return { days, isLoaded, restartAround };
}
