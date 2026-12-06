import type { DateTime } from 'luxon';

const DAYS_BEFORE_ANCHOR = 14;
const DAYS_AFTER_ANCHOR = 20;

/**
 * The days a calendar list draws around an anchor day: a fixed window from
 * two weeks before the anchor to the twentieth day after it, each at the
 * start of its day.
 */
export function getListWindowDates(anchor: DateTime): DateTime[] {
	const start = anchor.startOf('day').minus({ days: DAYS_BEFORE_ANCHOR });
	return Array.from(
		{ length: DAYS_BEFORE_ANCHOR + 1 + DAYS_AFTER_ANCHOR },
		(_, i) => start.plus({ days: i }),
	);
}
