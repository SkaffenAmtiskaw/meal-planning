import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { focusSettled } from '../_helpers/focusSettled';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { deleteFromCard } from './_helpers/deleteFromCard';
import {
	moreButton,
	openPhoneMore,
	phoneMoreMenu,
} from './_helpers/listMoreMenu';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { moreButtonPhrase } from './_helpers/moreButtonPhrase';

const DELETED = 'Dinner - Meatless';
const MEAL = 'Lunch';

// The phone month view opens with today selected, so these specs plan today's meals and never tap a day.
const today = () => DateTime.now() as DateTime<true>;

test('a screen reader hears a ⋯ sheet open and close over "Deleted …" without the bar read out again, reaches the bar’s buttons after the sheet’s own, and hears the sheet’s first item after ×', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), [MEAL, DELETED])],
	});
	await deleteFromCard(page, DELETED);
	const deleted = `Deleted ${DELETED}`;
	await expect(page.getByText(deleted, { exact: true })).toBeVisible();

	const more = moreButton(page, MEAL);
	await more.focus();
	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');
	const sheet = phoneMoreMenu(page, MEAL);
	await expect(sheet.getByText(deleted, { exact: true })).toBeVisible();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`dialog, Actions for ${MEAL}, modal`, 'button, Duplicate…']);
	await focusSettled(page);

	await sheet.getByRole('button', { name: 'Cancel' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Undo', 'button, Close']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
	await expect(page.getByText(deleted, { exact: true })).toBeVisible();
	await expect(more).toBeFocused();
	// A bar read out late would be heard by now.
	await focusSettled(page);
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([moreButtonPhrase(MEAL, 'dialog')]);

	await openPhoneMore(page, MEAL);
	await sheet.getByRole('button', { name: 'Close', exact: true }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Duplicate…']);
	await expect(sheet).toBeVisible();
	await expect(page.getByText(deleted, { exact: true })).toBeHidden();
});

test('a screen reader hears "Restored …" after Undo in another meal’s ⋯ sheet, with focus on the sheet’s first item', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), [MEAL, DELETED])],
	});
	await deleteFromCard(page, DELETED);
	await expect(
		page.getByText(`Deleted ${DELETED}`, { exact: true }),
	).toBeVisible();
	const sheet = await openPhoneMore(page, MEAL);
	const screenReader = await startScreenReader(page);
	// The reader says it's in the sheet the first time focus moves there.
	await sheet.getByRole('button', { name: 'Undo' }).focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toContain('button, Undo');
	await screenReader.clearSpokenPhrases();

	await page.keyboard.press('Enter');

	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Duplicate…', `polite: Restored ${DELETED}`]);
	await expect(sheet).toBeVisible();
});
