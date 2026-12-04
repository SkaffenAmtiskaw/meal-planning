import type { DateTime } from 'luxon';

import { pickerDay } from './pickerDay';

import type { Page } from '../../_fixtures';

// A list card's Move to… button, found by its spoken name, which starts with its visible text and then names the meal.
export const moveToButton = (page: Page, mealName: string) =>
	page.getByRole('button', { name: `Move to…, ${mealName}` });

// The picker Move to… opens, found by its title, which names it on desktop and on a phone.
export const movePicker = (page: Page) =>
	page.getByRole('dialog', { name: 'Move to', exact: true });

/**
 * A day in the open Move to picker, after turning to the next month if the
 * day isn't in the month the picker opened on, which is the meal's. The days
 * the specs pick are less than a month after the meal's.
 */
export const movePickerDay = async (
	page: Page,
	mealDate: DateTime,
	date: DateTime,
) => {
	const picker = movePicker(page);
	if (!date.hasSame(mealDate, 'month')) {
		await picker.getByRole('button', { name: 'Next month' }).click();
	}
	return pickerDay(picker, date);
};
