'use client';

import { memo, type ReactNode, type RefCallback } from 'react';

import type { DateTime } from 'luxon';

import { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import { formatDate } from '@/_utils/formatDate';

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
	return (
		// Focus lands on the day, named with its date, when the meal it was sent to has left the list.
		<li
			ref={itemRef}
			{...{ [FOCUS_MARKERS.day]: day.toISODate() }}
			aria-label={formatDate(day, 'weekdayMonthDay')}
			tabIndex={-1}
		>
			{renderDay(day)}
		</li>
	);
}, areItemPropsEqual);
