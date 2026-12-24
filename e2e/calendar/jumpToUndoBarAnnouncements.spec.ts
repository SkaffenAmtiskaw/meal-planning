import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { listDayHeading } from './_helpers/listDayHeading';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';
import { undoBarPhrase } from './_helpers/undoBarPhrase';

const jumpKeyHint = (page: Page) => page.getByText('F6', { exact: true });

const MEAL = "Persephone's Pomegranate Salad";

test('a screen reader hears "press F6" with the message after a delete by keyboard, and the bar shows it', async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await deleteFromCard(page, MEAL, 'keyboard');

	// The last two leave out what's heard on the way through ⋯, which differs between the menu and the sheet.
	await expect
		.poll(async () => (await screenReader.spokenPhrases()).slice(-2))
		.toEqual([
			listDayHeadingPhrase(tomorrow),
			undoBarPhrase(`Deleted ${MEAL}`),
		]);
	await expect(jumpKeyHint(page)).toBeVisible();
});

test('the bar hides its F6 hint after a delete by mouse, and shows it once Tab is pressed', async ({
	context,
	page,
}) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	await deleteFromCard(page, MEAL);
	await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
	await expect(jumpKeyHint(page)).toBeHidden();

	await page.keyboard.press('Tab');

	await expect(jumpKeyHint(page)).toBeVisible();
});

test('a screen reader hears only each button of the bar as F6 and then Tab reach it', async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	// By keyboard, so the hint already shows. The screen reader here can't hear one that F6 brings up.
	await deleteFromCard(page, MEAL, 'keyboard');
	await expect(listDayHeading(page, tomorrow)).toBeFocused();
	await expect(jumpKeyHint(page)).toBeVisible();

	const screenReader = await startScreenReader(page);
	await page.keyboard.press('F6');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Undo']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Close']);
});
