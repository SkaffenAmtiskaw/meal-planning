import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

// The ⋯ button, found by its spoken name.
const moreButton = (page: Page) =>
	page.getByRole('button', { name: `More actions for ${MEAL}` });

test('a screen reader hears ⋯ on a desktop list card open its menu, and Duplicate… open the Duplicate to picker', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await moreButton(page).focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup menu`,
		]);

	// Enter opens the menu with focus on the menu itself, which says nothing until Down reaches its item.
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menu')).toBeVisible();
	await page.keyboard.press('ArrowDown');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual(['menuitem, Duplicate…, position 1, set size 1']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			'dialog, Duplicate to',
			`button, Next day, ${shortDateLabel(tomorrow.plus({ days: 1 }))}`,
		]);
});

test('a screen reader hears a copy from a desktop list card confirmed, with focus back on ⋯', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const nextDay = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moreButton(page).click();
	await page.getByRole('menuitem', { name: 'Duplicate…' }).click();
	await page
		.getByRole('dialog', { name: 'Duplicate to', exact: true })
		.getByRole('button', { name: `Next day, ${shortDateLabel(nextDay)}` })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup menu`,
			`polite: Copied to ${shortDateLabel(nextDay)}`,
		]);
	await expect(
		listDay(page, tomorrow).getByRole('button', {
			name: `More actions for ${MEAL}`,
		}),
	).toBeFocused();
});

test('closing the Duplicate to picker from a desktop list card with Esc or a click outside puts focus back on ⋯', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	const picker = page.getByRole('dialog', {
		name: 'Duplicate to',
		exact: true,
	});
	const openPicker = async () => {
		await moreButton(page).click();
		await page.getByRole('menuitem', { name: 'Duplicate…' }).click();
		await expect(picker).toBeVisible();
	};

	await openPicker();
	await page.keyboard.press('Escape');
	await expect(picker).toBeHidden();
	await expect(moreButton(page)).toBeFocused();

	await openPicker();
	// A spot beside the list, where a click lands on nothing that takes focus.
	await page.mouse.click(5, 400);
	await expect(picker).toBeHidden();
	await expect(moreButton(page)).toBeFocused();
});
