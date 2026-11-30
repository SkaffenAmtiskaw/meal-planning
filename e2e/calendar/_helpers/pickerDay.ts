import type { DateTime } from 'luxon';

import { pickerDayName } from './calendarLabels';

import type { Locator } from '../../_fixtures';

/**
 * A date picker's day button inside the picker, found by its whole accessible name, such as "5 December 2026" or
 * "5 December 2026, has meals". Matching the whole name keeps the 5th from also matching the 15th.
 */
export const pickerDay = (picker: Locator, date: DateTime) =>
	picker.getByRole('button', {
		name: new RegExp(`^${pickerDayName(date)}(, has meals)?$`),
	});
