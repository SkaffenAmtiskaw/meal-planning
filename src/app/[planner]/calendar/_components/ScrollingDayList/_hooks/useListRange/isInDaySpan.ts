import type { DateTime } from 'luxon';

import type { DaySpan } from './types';

// Whether the day falls anywhere from the span's first day through its last.
export function isInDaySpan(day: DateTime, { start, end }: DaySpan): boolean {
	const date = day.startOf('day');
	return date >= start && date <= end;
}
