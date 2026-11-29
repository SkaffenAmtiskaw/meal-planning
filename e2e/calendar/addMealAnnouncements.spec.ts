import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName } from './_helpers/calendarLabels';
import { mealOn } from './_helpers/mealOn';
import { pickerDay } from './_helpers/pickerDay';

// The dialog's description is the whole form, so only its name and role are checked.
const ADD_MEAL_DIALOG = expect.stringMatching(/^dialog, Add Meal, .*, modal$/);

test('a screen reader hears focus move into the Add Meal form and back out when it closes', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context);
	const screenReader = await startScreenReader(page);

	await page.getByRole('button', { name: 'Add Meal' }).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Add Meal', ADD_MEAL_DIALOG, 'button, Close']);

	await screenReader.clearSpokenPhrases();
	await page.getByRole('button', { name: 'Cancel' }).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Cancel', 'button, Add Meal']);
});

test('a screen reader hears the Date field’s picker open, name a day with meals and hand focus back after a pick or Esc', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const today = DateTime.now();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(today, 'Dinner'),
	});
	const form = page.getByRole('dialog', { name: 'Add Meal' });
	const dateField = form.getByRole('button', { name: 'Date' });
	const emptyField = 'button, Date, not expanded, has popup dialog';
	const filledField = `button, Date ${today.toFormat('ccc, MMM d', { locale: 'en-US' })}, not expanded, has popup dialog`;
	const dayWithMeals = `button, ${today.toFormat('d MMMM yyyy', { locale: 'en-US' })}, has meals, current date`;
	const screenReader = await startScreenReader(page);

	await page.getByRole('button', { name: 'Add Meal' }).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Add Meal', ADD_MEAL_DIALOG, 'button, Close']);

	// With no date, the picker has no selected day, so focus lands on its first control.
	await screenReader.clearSpokenPhrases();
	await dateField.click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([emptyField, 'dialog, Date', 'button, Previous month']);

	// The click focuses the day first. Focus then leaves the picker for the form, so the form's dialog is read again.
	await screenReader.clearSpokenPhrases();
	await pickerDay(page.getByRole('dialog').last(), today).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([dayWithMeals, ADD_MEAL_DIALOG, filledField]);

	await screenReader.clearSpokenPhrases();
	await dateField.click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['dialog, Date', dayWithMeals]);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([ADD_MEAL_DIALOG, filledField]);
	await expect(form).toBeVisible();
});

// The phone form has no Close button, so focus moves to Cancel, the first button in its header.
test('a screen reader hears focus move into the phone Add Meal form', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context);
	const screenReader = await startScreenReader(page);

	await page.getByRole('button', { name: 'Add Meal' }).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, Add meal for ${dayFullName(DateTime.now())}`,
			ADD_MEAL_DIALOG,
			'button, Cancel',
		]);
});
