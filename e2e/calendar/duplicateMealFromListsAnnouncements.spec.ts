import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { pickerFor } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

test('a screen reader hears ⋯ on a desktop list card open its menu, and Duplicate… open the Duplicate to picker', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await moreButton(page, MEAL).focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup menu`,
		]);

	// Enter opens the menu with focus on the menu itself, which says nothing until Down reaches its item.
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	// The menu takes focus a moment after it shows, so a Down pressed before then loses its item to the menu.
	await expect(page.locator('[role="menu"]:focus-within')).toBeVisible();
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
	await moreButton(page, MEAL).click();
	await page.getByRole('menuitem', { name: 'Duplicate…' }).click();
	await pickerFor(page, 'Duplicate to')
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
	await expect(moreButton(listDay(page, tomorrow), MEAL)).toBeFocused();
});

test('closing the Duplicate to picker from a desktop list card with Esc or a click outside puts focus back on ⋯', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	const picker = pickerFor(page, 'Duplicate to');
	const openPicker = async () => {
		await moreButton(page, MEAL).click();
		await page.getByRole('menuitem', { name: 'Duplicate…' }).click();
		await expect(picker).toBeVisible();
	};

	await openPicker();
	await page.keyboard.press('Escape');
	await expect(picker).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();

	await openPicker();
	// A spot beside the list, where a click lands on nothing that takes focus.
	await page.mouse.click(5, 400);
	await expect(picker).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();
});

// A tap on the dimmed page above a phone sheet, which sits at the bottom of the screen.
const tapAboveSheet = (page: Page) => page.mouse.click(195, 40);

test('a screen reader hears ⋯ on a phone list card open its menu sheet, and Duplicate… open the Duplicate to sheet', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await moreButton(page, MEAL).focus();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup dialog`,
		]);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`dialog, Actions for ${MEAL}, modal`, 'button, Duplicate…']);

	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			'dialog, Duplicate to, modal',
			`button, Next day, ${shortDateLabel(tomorrow.plus({ days: 1 }))}`,
		]);
});

test('a screen reader hears a copy from a phone list card confirmed, with focus back on ⋯', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const nextDay = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Duplicate…' })
		.click();
	await pickerFor(page, 'Duplicate to')
		.getByRole('button', { name: `Next day, ${shortDateLabel(nextDay)}` })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup dialog`,
			`polite: Copied to ${shortDateLabel(nextDay)}`,
		]);
	await expect(moreButton(listDay(page, tomorrow), MEAL)).toBeFocused();
});

test('closing the phone ⋯ menu sheet with Cancel, Esc or a tap outside puts focus back on ⋯', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	const menu = phoneMoreMenu(page, MEAL);
	const openMenu = async () => {
		await moreButton(page, MEAL).click();
		await expect(menu).toBeVisible();
	};

	await openMenu();
	await menu.getByRole('button', { name: 'Cancel' }).click();
	await expect(menu).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();

	await openMenu();
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();

	await openMenu();
	await tapAboveSheet(page);
	await expect(menu).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();
});

test('closing the Duplicate to sheet from a phone list card with ×, Esc or a tap outside puts focus back on ⋯', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), MEAL),
	});
	await openList(page);
	const sheet = pickerFor(page, 'Duplicate to');
	const openSheet = async () => {
		await moreButton(page, MEAL).click();
		await phoneMoreMenu(page, MEAL)
			.getByRole('button', { name: 'Duplicate…' })
			.click();
		await expect(sheet).toBeVisible();
	};

	await openSheet();
	await sheet.getByRole('button', { name: 'Close' }).click();
	await expect(sheet).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();

	await openSheet();
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();

	await openSheet();
	await tapAboveSheet(page);
	await expect(sheet).toBeHidden();
	await expect(moreButton(page, MEAL)).toBeFocused();
});
