import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { pickerDayName } from './_helpers/calendarLabels';
import { mealOn } from './_helpers/mealOn';
import { pickerDay } from './_helpers/pickerDay';

test('a screen reader hears Jump to date open on the day in view, with its meals, and focus come back after a pick or Esc', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const today = DateTime.now();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(today, 'Dinner'),
	});
	// The trigger's name is "Date" followed by the date in view.
	const trigger = `button, Date ${today.toFormat('M/d/yyyy')}, not expanded, has popup dialog`;
	const jumpToDate = page.getByRole('button', { name: 'Date' });

	const opened = [
		trigger,
		'dialog, Date',
		`button, ${pickerDayName(today)}, has meals, current date`,
	];
	const screenReader = await startScreenReader(page);

	await jumpToDate.click();
	await expect.poll(() => screenReader.spokenPhrases()).toEqual(opened);

	await screenReader.clearSpokenPhrases();
	await pickerDay(page.getByRole('dialog'), today).click();
	await expect.poll(() => screenReader.spokenPhrases()).toEqual([trigger]);

	// Focus is already on the trigger, so only the picker is announced.
	await screenReader.clearSpokenPhrases();
	await jumpToDate.click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(opened.slice(1));
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual([trigger]);
});
