import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { mealOn } from './_helpers/mealOn';
import { monthsAhead } from './_helpers/monthsAhead';
import { openList } from './_helpers/openList';

const MEAL = 'Baba Yaga Borscht';

/**
 * What's heard after a pick, without Move to… itself. The picker hands focus
 * back to Move to… while the move saves, and whether the reader reads it
 * before focus moves on to the card depends on timing.
 */
const afterMoveTo = (phrases: string[]) =>
	phrases.filter((phrase) => !phrase.startsWith(`button, Move to…, ${MEAL}`));

/**
 * The meal's card in a list day. A meal card has no role or name, so a screen
 * reader hears nothing when focus lands on one, and the spec finds the card by
 * its test id and checks focus on it instead.
 */
const mealCard = (page: Page, date: DateTime) =>
	listDay(page, date).getByTestId('meal-card').filter({ hasText: MEAL });

test('a screen reader hears Move to… on a desktop list card by its visible text, then the meal, and its picker by its title', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await moveToButton(page, MEAL).focus();

	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, Move to…, ${MEAL}, not expanded, has popup dialog`]);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			'dialog, Move to',
			`button, Next day, ${shortDateLabel(tomorrow.plus({ days: 1 }))}`,
		]);
});

test('a screen reader hears a move from a desktop list card confirmed, with focus on the card under its new day, then the Undo, with focus on its card on its old day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, later)).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases()))
		// The reader runs the bar's message and its button together.
		.toEqual([`polite: Moved to ${shortDateLabel(later)}Undo`]);
	await expect(mealCard(page, later)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Moved back to ${shortDateLabel(tomorrow)}`]);
	await expect(mealCard(page, tomorrow)).toBeFocused();
});

test('a screen reader hears a move from a desktop list card to a day months away confirmed, with focus on the card under that day, then the Undo, with focus on its card on its old day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const far = monthsAhead();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, far)).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases()))
		.toEqual([`polite: Moved to ${shortDateLabel(far)}Undo`]);
	await expect(mealCard(page, far)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Moved back to ${shortDateLabel(tomorrow)}`]);
	await expect(mealCard(page, tomorrow)).toBeFocused();
});
