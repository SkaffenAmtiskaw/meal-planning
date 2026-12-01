import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { mealModal, openMealAction } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';

const MEAL = 'Baba Yaga Borscht';

// The dialog's phrase reads out the whole form, which changes with the form's content.
const EDIT_FORM = expect.stringMatching(/^dialog, Edit Meal, .*, modal$/);
// Read out when a save brings focus back to the read view, which the meal's name labels.
const MEAL_MODAL = `dialog, ${MEAL}, modal`;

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
	const save = page.getByRole('button', { name: 'Save changes' });
	await save.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MEAL_MODAL, 'button, Edit meal', 'polite: Changes saved.']);
	await expect(
		mealModal(page, MEAL).getByRole('button', { name: 'Edit meal' }),
	).toBeFocused();
});
