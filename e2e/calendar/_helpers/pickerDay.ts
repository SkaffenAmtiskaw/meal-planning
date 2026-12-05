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

/**
 * A day in a meal's open date picker, after turning to the next month if the
 * day isn't in the month the picker opened on, which is the meal's. The days
 * the specs pick are less than a month after the meal's.
 */
export const mealPickerDay = async (
	picker: Locator,
	mealDate: DateTime,
	date: DateTime,
) => {
	if (!date.hasSame(mealDate, 'month')) {
		await picker.getByRole('button', { name: 'Next month' }).click();
	}
	return pickerDay(picker, date);
};
