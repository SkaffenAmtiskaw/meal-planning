import type { DateTime } from 'luxon';

import { dayFullName } from './calendarLabels';

/**
 * What a screen reader says when focus lands on tomorrow in a list opened on
 * today. The list holds the 14 days before today, today, then 41 days after
 * it, so tomorrow is 16th of 56.
 */
export const tomorrowListItem = (tomorrow: DateTime) =>
	`listitem, ${dayFullName(tomorrow)}, level 1, position 16, set size 56`;
