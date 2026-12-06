import { DateTime } from 'luxon';

import { pickerDay } from './pickerDay';

import { expect, type Page } from '../../_fixtures';

// Picks a day in the open date picker, paging from the month it shows to the day's month.
export const pickDate = async (page: Page, date: DateTime) => {
	const picker = page
		.getByRole('dialog')
		.filter({ has: page.getByRole('button', { name: 'Next month' }) });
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

	await pickerDay(picker, date).click();
	await expect(picker).toBeHidden();
};
