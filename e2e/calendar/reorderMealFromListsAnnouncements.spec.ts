import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { holdSave } from './_helpers/holdSave';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { moreButtonPhrase } from './_helpers/moreButtonPhrase';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

test('a screen reader hears Move up in a phone list card’s ⋯ sheet with the meal it passes', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, ['Lunch', MEAL])],
	});
	await openList(page);
	await moreButton(page, MEAL).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`dialog, Actions for ${MEAL}, modal`, 'button, Duplicate…']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Tab');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['button, Move up Before Lunch']);
});

test('a screen reader hears a move up from a phone list card, with focus on the card’s ⋯ while it saves and after', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, ['Lunch', MEAL])],
	});
	await openList(page);
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: /^Move up/ })
		.focus();
	const letSaveThrough = await holdSave(page);
	const screenReader = await startScreenReader(page);
	const busyMoreButton = moreButtonPhrase(MEAL, 'dialog', { disabled: true });

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([busyMoreButton]);
	letSaveThrough();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([busyMoreButton, `polite: Moved ${MEAL} before Lunch`]);
	await expect(listDay(page, tomorrow)).toHaveText(
		/Dinner - Meatless[\s\S]*Lunch/,
	);
	await expect(moreButton(listDay(page, tomorrow), MEAL)).toBeFocused();
});
