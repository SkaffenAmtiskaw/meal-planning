import { DateTime } from 'luxon';

import { pickerDay } from './pickerDay';

import { expect, type Page } from '../../_fixtures';

// The fields to fill. A field left out keeps what the form shows.
type MealFormFields = {
	// An ISO date, YYYY-MM-DD, which the helper picks in the Date field's picker.
	date?: string;
	name?: string;
	description?: string;
};

// The form's title, which is also the dialog's name.
type MealFormTitle = 'Add Meal' | 'Edit Meal';

const saveButtonName = {
	'Add Meal': 'Add Meal',
	'Edit Meal': 'Save changes',
} satisfies Record<MealFormTitle, string>;

// The open meal form. Found by its title, since the Date field's picker is a dialog too.
const mealForm = (page: Page, title: MealFormTitle) =>
	page.getByRole('dialog', { name: title });

// Picks a day in the open Date picker, paging from the month it shows to the day's month.
const pickDate = async (page: Page, date: DateTime) => {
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

// Fills the open meal form's date, name and description, on desktop or phone.
export const fillMealForm = async (
	page: Page,
	{ date, name, description }: MealFormFields,
	title: MealFormTitle = 'Add Meal',
) => {
	const form = mealForm(page, title);
	if (date !== undefined) {
		await form.getByRole('button', { name: 'Date' }).click();
		await pickDate(page, DateTime.fromISO(date));
	}
	if (name !== undefined) {
		await form.getByRole('textbox', { name: 'Meal name' }).fill(name);
	}
	if (description !== undefined) {
		await form.getByRole('textbox', { name: 'Description' }).fill(description);
	}
};

// Saves the open meal form.
export const saveMealForm = async (
	page: Page,
	title: MealFormTitle = 'Add Meal',
) => {
	await mealForm(page, title)
		.getByRole('button', { name: saveButtonName[title] })
		.click();
};
