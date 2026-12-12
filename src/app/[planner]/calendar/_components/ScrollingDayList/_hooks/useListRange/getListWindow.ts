import type { DateTime } from 'luxon';

import type { DaySpan } from './types';

const DAYS_BEFORE_ANCHOR = 14;
const DAYS_AFTER_ANCHOR = 20;

/**
 * The days a calendar list draws when it opens or restarts on an anchor day:
 * a fixed window from two weeks before the anchor to the twentieth day after
 * it, each end at the start of its day.
 */
export function getListWindow(anchor: DateTime): DaySpan {
	const day = anchor.startOf('day');
	return {
		start: day.minus({ days: DAYS_BEFORE_ANCHOR }),
		end: day.plus({ days: DAYS_AFTER_ANCHOR }),
	};
}
