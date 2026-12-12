'use client';

import { memo, type ReactNode, type RefCallback } from 'react';

import type { DateTime } from 'luxon';

import { formatDate } from '@/_utils/formatDate';

import { FOCUS_MARKERS } from '../../../_utils/focusMarkers';

interface ScrollingDayListItemProps {
	day: DateTime;
	// Registers the item, so the list can measure it and scroll to it.
	itemRef: RefCallback<HTMLElement>;
	// Draws the day's content inside the item.
	renderDay: (date: DateTime) => ReactNode;
}

/**
 * A row's content reads what it shows itself, so only its date decides what
 * it draws. The list is drawn again each time the top day changes, often with
 * a new `renderDay`, and comparing only the date keeps the rows already drawn
 * from redrawing then, so the cost of a stop doesn't grow with how far the
 * list has scrolled. A row keeps the `itemRef` it was first given, which stays
 * attached for as long as the row is drawn.
 */
const isSameDay = (
	previous: ScrollingDayListItemProps,
	next: ScrollingDayListItemProps,
): boolean => previous.day.toISODate() === next.day.toISODate();

/**
 * One day of a scrolling calendar list, which draws again only when its date
 * changes.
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
}, isSameDay);
