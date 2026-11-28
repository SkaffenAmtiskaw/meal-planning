import { DateTime } from 'luxon';

import { formatDate } from './formatDate';

// Takes today rather than reading the clock, so the server and the browser draw the same text.
export function formatLongDate(date: string, today: DateTime): string {
	const dateTime = DateTime.fromISO(date);

	return formatDate(
		dateTime,
		dateTime.year === today.year ? 'weekdayMonthDay' : 'weekdayMonthDayYear',
	);
}
