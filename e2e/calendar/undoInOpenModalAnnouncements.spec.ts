import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { focusSettled } from '../_helpers/focusSettled';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { listEditButton } from './_helpers/listEditButton';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';

const DELETED = "Icarus' Sunrise Omelette";
const MEAL = "Ariadne's Threaded Noodles";

test('a screen reader hears the Edit Meal form open and close over "Deleted …", without the bar read out again', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, [DELETED, MEAL])],
	});
	await openList(page);
	await deleteFromCard(page, DELETED);
	const deleted = `Deleted ${DELETED}`;
	await expect(page.getByText(deleted, { exact: true })).toBeVisible();

	const edit = listEditButton(page, tomorrow, MEAL);
	await edit.focus();
	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');
	const form = page.getByRole('dialog', { name: 'Edit Meal' });
	await expect(form.getByText(deleted, { exact: true })).toBeVisible();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			// The dialog's phrase reads out the whole form, which changes with the form's content.
			expect.stringMatching(/^dialog, Edit Meal, .*, modal$/),
			`button, Date ${shortDateLabel(tomorrow)}, not expanded, has popup dialog`,
		]);
	await focusSettled(page);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect(form).toBeHidden();
	await expect(page.getByText(deleted, { exact: true })).toBeVisible();
	await expect(edit).toBeFocused();
	// A bar read out late would be heard by now.
	await focusSettled(page);
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, Edit ${MEAL}`]);
});
