import type { DateTime } from 'luxon';

// Every day from the start to the end, both included, each at the start of its day.
export function getDaysBetween(start: DateTime, end: DateTime): DateTime[] {
	const first = start.startOf('day');
	const count = Math.round(end.startOf('day').diff(first, 'days').days) + 1;
	return Array.from({ length: Math.max(count, 0) }, (_, i) =>
		first.plus({ days: i }),
	);
}
