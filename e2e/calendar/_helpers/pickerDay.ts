import { DateTime } from 'luxon';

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
 * A day in an open date picker, after paging from the month the picker's title shows to the day's month, however
 * many months apart. It returns the button unclicked, so a caller can click or focus it.
 */
export const pagedPickerDay = async (picker: Locator, date: DateTime) => {
	// The picker's month title, like "November 2026". A day button's name starts with its day number.
	const title = picker.getByRole('button', { name: /^[A-Za-z]+ \d{4}$/ });
	const shown = DateTime.fromFormat(await title.innerText(), 'MMMM yyyy', {
		locale: 'en-US',
	});
	const months = date.startOf('month').diff(shown, 'months').months;
	const pager = picker.getByRole('button', {
		name: months > 0 ? 'Next month' : 'Previous month',
	});
	for (let i = 0; i < Math.abs(months); i++) {
		await pager.click();
	}
	return pickerDay(picker, date);
};
