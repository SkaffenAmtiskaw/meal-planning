import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName } from './_helpers/calendarLabels';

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
