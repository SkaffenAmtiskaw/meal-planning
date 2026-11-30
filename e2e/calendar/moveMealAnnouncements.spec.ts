import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { mealModal } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';
import { pickerDay } from './_helpers/pickerDay';

const MEAL = 'Baba Yaga Borscht';

// Read out each time focus comes into the meal modal from outside it, such as back from the picker.
const MODAL = `dialog, ${MEAL}, modal`;
const TRIGGER = 'button, Move to…, not expanded, has popup dialog';
const PICKER = 'dialog, Move to…';

const dayName = (date: DateTime) =>
	date.toFormat('d MMMM yyyy', { locale: 'en-US' });
const shortDate = (date: DateTime) =>
	date.toFormat('ccc, MMM d', { locale: 'en-US' });

// Opens the meal's modal from its month cell and returns its Move to… button.
const openMoveTo = async (page: Page, date: DateTime) => {
	await page
		.getByRole('gridcell', { name: monthCellName(date, 1) })
		.getByText(MEAL)
		.click();
	return mealModal(page, MEAL).getByRole('button', { name: 'Move to…' });
};

test('a screen reader hears Move to… open its picker on the first card, and Esc close only the picker', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const moveTo = await openMoveTo(page, tomorrow);
	const screenReader = await startScreenReader(page);

	await moveTo.focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MODAL, TRIGGER]);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			PICKER,
			`button, Next day, ${shortDate(tomorrow.plus({ days: 1 }))}`,
		]);
	await expect(moveTo).toHaveAttribute('aria-expanded', 'true');

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Escape');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MODAL, TRIGGER]);
	await expect(mealModal(page, MEAL)).toBeVisible();
});

test('a screen reader hears the move confirmed from inside the modal, and Undo confirmed with focus back on Move to…', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const nextDay = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const moveTo = await openMoveTo(page, tomorrow);
	const modal = mealModal(page, MEAL);
	await moveTo.focus();
	await page.keyboard.press('Enter');
	await expect(moveTo).toHaveAttribute('aria-expanded', 'true');
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	// Focus comes back to Move to… while the move saves, so it may be read as busy.
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			MODAL,
			expect.stringMatching(
				/^button, Move to…, (disabled, )?not expanded, has popup dialog$/,
			),
			// The reader runs the bar's message and its button together.
			`polite: Moved to ${shortDate(nextDay)}Undo`,
		]);
	await expect(
		modal.getByRole('status').getByText(`Moved to ${shortDate(nextDay)}`),
	).toBeVisible();

	await page.keyboard.press('Tab');
	await expect(modal.getByRole('button', { name: 'Undo' })).toBeFocused();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([TRIGGER, `polite: Moved back to ${shortDate(tomorrow)}`]);
	await expect(moveTo).toBeFocused();
});

test('a screen reader hears a past meal’s picker open on its day with meals, and picking that day only close it', {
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
	const moveTo = await openMoveTo(page, tenDaysAgo);
	const screenReader = await startScreenReader(page);

	await moveTo.click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			MODAL,
			TRIGGER,
			PICKER,
			`button, ${dayName(tenDaysAgo)}, has meals`,
		]);

	await screenReader.clearSpokenPhrases();
	await pickerDay(
		page.getByRole('dialog', { name: 'Move to…' }),
		tenDaysAgo,
	).click();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([MODAL, TRIGGER]);
	await expect(mealModal(page, MEAL)).toContainText(
		tenDaysAgo.toFormat('EEEE, MMMM d', { locale: 'en-US' }),
	);
});
