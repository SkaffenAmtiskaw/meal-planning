import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName, shortDateLabel } from './_helpers/calendarLabels';
import { mealOn } from './_helpers/mealOn';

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
	// The switcher's radio inputs are hidden, so a user clicks, and the spec finds, each option's text.
	await page.getByText('List', { exact: true }).click();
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
	await page.getByText('List', { exact: true }).click();
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await page.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	await page.getByRole('button', { name: 'Save changes' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['polite: Changes saved.', `button, Edit ${RENAMED}`]);
	await expect(
		page.getByRole('button', { name: `Edit ${RENAMED}` }),
	).toBeFocused();
});

test("a screen reader hears a delete from a desktop list's form confirmed, with focus on the meal's day, then the Undo, with focus on its card", {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await page.getByText('List', { exact: true }).click();
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await page.getByRole('button', { name: 'Delete meal' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			// The reader runs the bar's message and its button together.
			`polite: Deleted ${MEAL}Undo`,
			// The list holds the 14 days before today, today, then 20 days after it, so tomorrow is 16th of 35.
			`listitem, ${dayFullName(tomorrow)}, level 1, position 16, set size 35`,
		]);
	await expect(
		page.getByRole('listitem', { name: dayFullName(tomorrow) }),
	).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		// A list card has no role or name, so moving focus onto it is heard as nothing.
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(
		page
			.getByRole('listitem', { name: dayFullName(tomorrow) })
			.locator(':focus'),
	).toContainText(MEAL);
});
