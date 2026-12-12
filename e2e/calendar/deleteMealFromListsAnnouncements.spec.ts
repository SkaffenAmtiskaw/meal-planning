import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

test('a screen reader hears a delete from a desktop list card’s ⋯ menu confirmed, with focus on the meal’s day rather than ⋯, then the Undo, with focus on its card', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moreButton(page, MEAL).click();
	await page.getByRole('menuitem', { name: 'Delete meal' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			// The list holds the 14 days before today, today, then 41 days after it, so tomorrow is 16th of 56.
			`listitem, ${dayFullName(tomorrow)}, level 1, position 16, set size 56`,
			// The reader runs the bar's message and its button together.
			`polite: Deleted ${MEAL}Undo`,
		]);
	await expect(listDay(page, tomorrow)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		// A list card has no role or name, so moving focus onto it is heard as nothing.
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(listDay(page, tomorrow).locator(':focus')).toContainText(MEAL);
});

test('a screen reader hears a delete from a phone list card’s ⋯ menu sheet confirmed, with focus on the meal’s day, then the Undo, with focus on its card', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Delete meal' })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`listitem, ${dayFullName(tomorrow)}, level 1, position 16, set size 56`,
			`polite: Deleted ${MEAL}Undo`,
		]);
	await expect(listDay(page, tomorrow)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(listDay(page, tomorrow).locator(':focus')).toContainText(MEAL);
});
