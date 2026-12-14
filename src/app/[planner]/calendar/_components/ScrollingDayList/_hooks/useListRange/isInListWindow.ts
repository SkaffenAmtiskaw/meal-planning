import type { DateTime } from 'luxon';

import { getListWindow } from './getListWindow';
import { isInDaySpan } from './isInDaySpan';

// Whether the day falls among the days a calendar list draws when it opens on the anchor.
export function isInListWindow(day: DateTime, anchor: DateTime): boolean {
	return isInDaySpan(day, getListWindow(anchor));
}
