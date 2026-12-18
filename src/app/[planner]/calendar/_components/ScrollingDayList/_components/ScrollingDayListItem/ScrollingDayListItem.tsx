'use client';

import { memo, type ReactNode, type RefCallback } from 'react';

import type { DateTime } from 'luxon';

interface ScrollingDayListItemProps {
	day: DateTime;
	// Registers the item, so the list can measure it and scroll to it.
	itemRef: RefCallback<HTMLElement>;
	// Draws the day's content inside the item.
	renderDay: (date: DateTime) => ReactNode;
}

/**
 * A day can arrive as a new value for the same date, so the dates are
 * compared rather than the values.
 */
const areItemPropsEqual = (
	previous: ScrollingDayListItemProps,
	next: ScrollingDayListItemProps,
): boolean =>
	previous.day.toISODate() === next.day.toISODate() &&
	previous.itemRef === next.itemRef &&
	previous.renderDay === next.renderDay;

/**
 * One day of a scrolling calendar list, which draws again only when its date,
 * `itemRef` or `renderDay` changes.
 */
export const ScrollingDayListItem = memo(function ScrollingDayListItem({
	day,
	itemRef,
	renderDay,
}: ScrollingDayListItemProps) {
	return <li ref={itemRef}>{renderDay(day)}</li>;
}, areItemPropsEqual);
