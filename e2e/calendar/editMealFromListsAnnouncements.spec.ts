import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { listEditButton } from './_helpers/listEditButton';
import { fillMealForm } from './_helpers/mealForm';
import { mealOn } from './_helpers/mealOn';
import { monthsAhead } from './_helpers/monthsAhead';
import { openList } from './_helpers/openList';

const MEAL = "Rapunzel's Rampion Salad";
const RENAMED = 'Taco Night';

// The dialog's phrase reads out the whole form, which changes with the form's content.
const EDIT_FORM = expect.stringMatching(/^dialog, Edit Meal, .*, modal$/);

test('a screen reader hears focus move into the Edit Meal form from a desktop list card', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await page.getByRole('button', { name: `Edit ${MEAL}` }).focus();

	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');

	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			EDIT_FORM,
			`button, Date ${shortDateLabel(tomorrow)}, not expanded, has popup dialog`,
		]);
});

test('a screen reader hears "Changes saved." once a desktop list save closes the form, with focus on the meal\'s Edit button', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await page.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	await page.getByRole('button', { name: 'Save changes' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, Edit ${RENAMED}`, 'polite: Changes saved.']);
	await expect(
		page.getByRole('button', { name: `Edit ${RENAMED}` }),
	).toBeFocused();
});

test('a screen reader hears "Changes saved." once a desktop list save to a day months away closes the form, then the meal\'s Edit button there as focus lands on it', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const far = monthsAhead();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await fillMealForm(page, { date: far.toISODate() }, 'Edit Meal');
	await page.getByRole('button', { name: 'Save changes' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	// "Changes saved." comes first, because focus waits for the list to restart around the far day.
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['polite: Changes saved.', `button, Edit ${MEAL}`]);
	await expect(listEditButton(page, far, MEAL)).toBeFocused();
});

test("a screen reader hears a delete from a desktop list's form confirmed, with focus on the meal's day, then the Undo, with focus on its card", {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await page.getByRole('button', { name: 'Delete meal' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			listDayHeadingPhrase(tomorrow),
			// The reader runs the bar's message and its button together.
			`polite: Deleted ${MEAL}Undo`,
		]);
	await expect(listDayHeading(page, tomorrow)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		// A list card has no role or name, so moving focus onto it is heard as nothing.
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(listDay(page, tomorrow).locator(':focus')).toContainText(MEAL);
});
