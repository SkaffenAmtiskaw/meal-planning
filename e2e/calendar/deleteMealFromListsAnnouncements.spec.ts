import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { holdSave } from './_helpers/holdSave';
import { listDayHeading } from './_helpers/listDayHeading';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { listMealCard } from './_helpers/listMealCard';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { mealOn } from './_helpers/mealOn';
import { moreButtonPhrase } from './_helpers/moreButtonPhrase';
import { openList } from './_helpers/openList';
import { undoBarPhrase } from './_helpers/undoBarPhrase';

const MEAL = 'Dinner - Meatless';

test('a screen reader hears a delete from a desktop list card’s ⋯ menu with ⋯ while it saves, then confirmed with focus on the meal’s day, then the Undo, with focus on its card', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moreButton(page, MEAL).click();
	await page.getByRole('menuitem', { name: 'Delete meal' }).focus();
	const letSaveThrough = await holdSave(page);
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([moreButtonPhrase(MEAL, 'menu')]);
	letSaveThrough();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			moreButtonPhrase(MEAL, 'menu'),
			listDayHeadingPhrase(tomorrow),
			undoBarPhrase(`Deleted ${MEAL}`),
		]);
	await expect(listDayHeading(page, tomorrow)).toBeFocused();
	await expect(listDayHeading(page, tomorrow)).toHaveCSS(
		'outline-style',
		'none',
	);

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		// A list card has no role or name, so moving focus onto it is heard as nothing.
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(listMealCard(page, tomorrow, MEAL)).toBeFocused();
});

test('a screen reader hears a delete from a phone list card’s ⋯ menu sheet with ⋯ while it saves, then confirmed with focus on the meal’s day, then the Undo, with focus on its card', {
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
	const letSaveThrough = await holdSave(page);
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([moreButtonPhrase(MEAL, 'dialog')]);
	letSaveThrough();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			moreButtonPhrase(MEAL, 'dialog'),
			listDayHeadingPhrase(tomorrow),
			undoBarPhrase(`Deleted ${MEAL}`),
		]);
	await expect(listDayHeading(page, tomorrow)).toBeFocused();
	await expect(listDayHeading(page, tomorrow)).toHaveCSS(
		'outline-style',
		'none',
	);

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(listMealCard(page, tomorrow, MEAL)).toBeFocused();
});
