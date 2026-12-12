import type { DateTime } from 'luxon';

// The first and last days of a run of days, each at the start of its day.
export interface DaySpan {
	start: DateTime;
	end: DateTime;
}
