import type { DateTime } from 'luxon';

import { getListWindow } from './getListWindow';

// Whether the day falls among the days a calendar list draws when it opens on the anchor.
export function isInListWindow(day: DateTime, anchor: DateTime): boolean {
	const { start, end } = getListWindow(anchor);
	const date = day.startOf('day');
	return date >= start && date <= end;
}
