import type { DateTime } from 'luxon';

// The first and last days a calendar list draws, each at the start of its day.
export interface ListWindow {
	start: DateTime;
	end: DateTime;
}
