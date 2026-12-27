import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import {
	dayFullName,
	pickerDayName,
	shortDateLabel,
} from './_helpers/calendarLabels';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { fillMealForm } from './_helpers/mealForm';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';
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
	const filledField = `button, Date ${shortDateLabel(today)}, not expanded, has popup dialog`;
	const dayWithMeals = `button, ${pickerDayName(today)}, has meals, current date`;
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

test('a screen reader hears a failed save’s error alert with focus still on Add Meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context);
	await page.getByRole('button', { name: 'Add Meal' }).click();
	await fillMealForm(page, {
		date: DateTime.now().toISODate(),
		name: 'Dinner - Meatless',
		description: '',
	});
	const save = page
		.getByRole('dialog', { name: 'Add Meal' })
		.getByRole('button', { name: 'Add Meal' });
	// Holds the save's request until the busy button is checked, then fails it as a dropped connection would.
	let failSave = () => {};
	await page.route('**/*', async (route) => {
		if (!(await route.request().headerValue('next-action'))) {
			return route.fallback();
		}
		await new Promise<void>((resolve) => {
			failSave = resolve;
		});
		await route.abort();
	});
	await save.focus();
	const screenReader = await startScreenReader(page);

	// The reader says nothing as the button turns busy, because focus stays on it rather than moving.
	await page.keyboard.press('Enter');
	await expect(save).toHaveAttribute('aria-disabled', 'true');
	await expect(save).toBeFocused();
	expect(await screenReader.spokenPhrases()).toEqual([]);

	failSave();
	// Mantine's Alert sets its ids just after it appears, and the reader reads a live region again on each change, so only what's read counts.
	await expect
		.poll(async () => [...new Set(await screenReader.spokenPhrases())])
		.toEqual(['assertive: Failed to fetch']);
	await expect(save).toBeFocused();
	await expect(save).not.toHaveAttribute('aria-disabled');
});

test('a screen reader hears Undo keep focus in the Add Meal form', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now(), 'Dinner'),
	});
	await openList(page);
	await deleteFromCard(page, 'Dinner');
	await page.getByRole('button', { name: 'Add Meal', exact: true }).click();
	const form = page.getByRole('dialog', { name: 'Add Meal' });
	// Started before focus moves to Undo, so the reader is already in the form when Undo is pressed.
	const screenReader = await startScreenReader(page);
	await form.getByRole('button', { name: 'Undo' }).focus();

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			'button, Date, not expanded, has popup dialog',
			'polite: Restored Dinner',
		]);
});

test('a screen reader hears the phone’s Add Meal between the Month/List switch and the list, and again after Cancel', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const addMeal = `button, Add meal for ${dayFullName(DateTime.now())}`;
	await openPlannerCalendar(page, context);
	await openList(page);
	const viewSwitch = page.getByRole('radio', { name: 'List' });
	await viewSwitch.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Tab');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual([addMeal]);

	await page.keyboard.press('Shift+Tab');
	await expect(viewSwitch).toBeFocused();

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	// The phone form has no Close button, so focus moves to Cancel, the first button in its header.
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([addMeal, ADD_MEAL_DIALOG, 'button, Cancel']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual([addMeal]);

	// Last, because the list adds earlier days as focus enters it, so Shift+Tab doesn't come straight back out.
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([expect.stringMatching(/^button, Add meal for /)]);
});
