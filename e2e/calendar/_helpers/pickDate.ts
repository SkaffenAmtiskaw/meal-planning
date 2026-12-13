import type { DateTime } from 'luxon';

import { pagedPickerDay } from './pickerDay';

import { expect, type Page } from '../../_fixtures';

// Picks a day in the open date picker, paging from the month it shows to the day's month.
export const pickDate = async (page: Page, date: DateTime) => {
	const picker = page
		.getByRole('dialog')
		.filter({ has: page.getByRole('button', { name: 'Next month' }) });
	await (await pagedPickerDay(picker, date)).click();
	await expect(picker).toBeHidden();
};
