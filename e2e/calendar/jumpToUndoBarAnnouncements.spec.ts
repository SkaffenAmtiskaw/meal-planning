import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = "Persephone's Pomegranate Salad";

test('a screen reader hears only each button of the bar as F6 and then Tab reach it', async ({
	context,
	page,
}) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	await deleteFromCard(page, MEAL);
	await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();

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
