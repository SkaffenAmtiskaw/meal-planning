'use client';

import { useEffectEvent, useLayoutEffect } from 'react';

import type { DateTime } from 'luxon';

import type { ScrollToItem } from '@/_hooks';

/**
 * Opens a calendar list with the day at the top. Only the day the list
 * opened on counts, so a later change to the day never scrolls it.
 */
export function useOpenOnDay(
	scrollTo: ScrollToItem<string>['scrollTo'],
	day: DateTime,
): void {
	const open = useEffectEvent(() => {
		scrollTo(day.toISODate() as string, 'instant');
	});

	// Before paint, so the list never shows its first day before scrolling.
	useLayoutEffect(() => {
		open();
	}, []);
}
