import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { focusSettled } from '../_helpers/focusSettled';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { mealModal, openMealAction } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';

const MEAL = 'Baba Yaga Borscht';

// The dialog's phrase reads out the whole form, which changes with the form's content.
const EDIT_FORM = expect.stringMatching(/^dialog, Edit Meal, .*, modal$/);
// The name a save gives the meal. The read view it returns to is labelled with it.
const RENAMED = 'Borscht Night';
const discardQuestion = (meal: string) =>
	`dialog, Discard your changes to this meal?, Your edits to ${meal} haven't been saved. Keep editing Discard changes, modal`;

test('a screen reader hears focus move into the Edit Meal form, and back on Edit meal after Cancel', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			EDIT_FORM,
			`button, Date ${shortDateLabel(tomorrow)}, not expanded, has popup dialog`,
		]);

	await page.getByRole('button', { name: 'Cancel' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Edit meal']);
	await expect(mealModal(page, MEAL)).toBeVisible();
});

test('a screen reader hears "Changes saved." from inside the modal, with focus back on Edit meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();
	await page.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	const save = page.getByRole('button', { name: 'Save changes' });
	await save.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`dialog, ${RENAMED}, modal`,
			'button, Edit meal',
			'polite: Changes saved.',
		]);
	await expect(
		mealModal(page, RENAMED).getByRole('button', { name: 'Edit meal' }),
	).toBeFocused();
});

test('a screen reader hears the discard question open, and focus back on Edit meal after Discard changes', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();
	await page.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	await page.getByRole('button', { name: 'Cancel' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([discardQuestion(MEAL), 'button, Keep editing']);
	await focusSettled(page);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Discard changes']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	// Focus comes back from the question's own dialog, so the meal's dialog is read again first.
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`dialog, ${MEAL}, modal`, 'button, Edit meal']);
	await expect(mealModal(page, MEAL)).toBeVisible();
});

test('a screen reader hears the discard question open over "Changes saved.", without the bar read out again', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();
	const name = page.getByRole('textbox', { name: 'Meal name' });
	await name.fill(RENAMED);
	await page.getByRole('button', { name: 'Save changes' }).click();
	const saved = page.getByText('Changes saved.', { exact: true }).last();
	await expect(saved).toBeVisible();

	// Back into the form and out again while the bar is still up.
	await mealModal(page, RENAMED)
		.getByRole('button', { name: 'Edit meal' })
		.click();
	await name.fill(MEAL);
	await page.getByRole('button', { name: 'Cancel' }).focus();
	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');

	const question = page.getByRole('dialog', {
		name: 'Discard your changes to this meal?',
	});
	await expect(question.getByText('Changes saved.')).toBeVisible();
	await focusSettled(page);
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([discardQuestion(RENAMED), 'button, Keep editing']);
});
