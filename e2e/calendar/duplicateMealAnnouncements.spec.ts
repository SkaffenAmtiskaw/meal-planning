import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { pickerDayName, shortDateLabel } from './_helpers/calendarLabels';
import { mealModal, openMealAction, pickerFor } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';
import { pickerDay } from './_helpers/pickerDay';

const MEAL = 'Baba Yaga Borscht';

// Read out each time focus comes into the meal modal from outside it, such as back from the picker.
const MODAL = `dialog, ${MEAL}, modal`;
const TRIGGER = 'button, Duplicate…, not expanded, has popup dialog';
// Focus comes back to Duplicate… while the copy saves, so it may be read as busy.
const BUSY_TRIGGER = expect.stringMatching(
	/^button, Duplicate…, (disabled, )?not expanded, has popup dialog$/,
);
const PICKER = 'dialog, Duplicate to';

test('a screen reader hears Duplicate… open its picker on the first card, and Esc close only the picker', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const duplicate = await openMealAction(page, tomorrow, MEAL, 'Duplicate…');
	const screenReader = await startScreenReader(page);

	await duplicate.focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MODAL, TRIGGER]);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			PICKER,
			`button, Next day, ${shortDateLabel(tomorrow.plus({ days: 1 }))}`,
		]);
	await expect(duplicate).toHaveAttribute('aria-expanded', 'true');

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MODAL, TRIGGER]);
	await expect(mealModal(page, MEAL)).toBeVisible();
});

test('a screen reader hears the copy confirmed politely from inside the modal, with focus back on Duplicate…', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const nextDay = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const duplicate = await openMealAction(page, tomorrow, MEAL, 'Duplicate…');
	const modal = mealModal(page, MEAL);
	await duplicate.focus();
	await page.keyboard.press('Enter');
	await expect(duplicate).toHaveAttribute('aria-expanded', 'true');
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			MODAL,
			BUSY_TRIGGER,
			`polite: Copied to ${shortDateLabel(nextDay)}`,
		]);
	await expect(
		modal.getByRole('status').getByText(`Copied to ${shortDateLabel(nextDay)}`),
	).toBeVisible();
	await expect(duplicate).toBeFocused();
});

test('a screen reader hears a past meal’s picker open on its day with meals, and picking that day copy the meal there', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	// Both cards would land before today, so the picker has none.
	const tenDaysAgo = DateTime.now().minus({ days: 10 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tenDaysAgo, MEAL),
	});
	// The month view opens on today's month, which may not hold the meal's day.
	if (!tenDaysAgo.hasSame(DateTime.now(), 'month')) {
		await page.getByRole('button', { name: 'Previous' }).click();
	}
	const duplicate = await openMealAction(page, tenDaysAgo, MEAL, 'Duplicate…');
	const screenReader = await startScreenReader(page);

	await duplicate.click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			MODAL,
			TRIGGER,
			PICKER,
			`button, ${pickerDayName(tenDaysAgo)}, has meals`,
		]);

	await screenReader.clearSpokenPhrases();
	await pickerDay(pickerFor(page, 'Duplicate to'), tenDaysAgo).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			MODAL,
			BUSY_TRIGGER,
			`polite: Copied to ${shortDateLabel(tenDaysAgo)}`,
		]);
});
