import type { DateTime } from 'luxon';

import { dayFullName } from './calendarLabels';

// What a screen reader says when focus lands on a day's heading in the desktop or phone list. Today's is followed by "current date".
export const listDayHeadingPhrase = (date: DateTime) =>
	`heading, ${dayFullName(date)}, level 2`;
