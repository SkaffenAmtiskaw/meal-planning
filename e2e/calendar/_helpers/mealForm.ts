import { DateTime } from 'luxon';

import { pickDate } from './pickDate';

import type { Page } from '../../_fixtures';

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

// Opens Add Meal from the page's own button, on desktop or phone, and returns the form.
export const openAddMeal = async (page: Page) => {
	// Found by its text, because the phone's button is named for its day, as each day's own add button is.
	await page.getByText('Add Meal', { exact: true }).click();
	return mealForm(page, 'Add Meal');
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
