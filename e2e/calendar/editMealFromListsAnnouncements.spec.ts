import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { mealOn } from './_helpers/mealOn';

const MEAL = "Rapunzel's Rampion Salad";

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
