import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { pickerFor } from './_helpers/mealModal';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';
import { pastTheList } from './_helpers/pastTheList';
import { mealPickerDay, pickerDay } from './_helpers/pickerDay';

const MEAL = 'Dinner - Meatless';
const MEALS = ['Lunch', MEAL, 'Dessert'];

test('Duplicate… in a desktop list card’s ⋯ menu copies the meal after the meals on the day picked, and leaves the original where it was', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const nextDay = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS), mealsOnDay(nextDay, ['Supper'])],
	});
	await openList(page);

	await moreButton(page, MEAL).click();
	await page.getByRole('menuitem', { name: 'Duplicate…' }).click();
	await pickerFor(page, 'Duplicate to')
		.getByRole('button', { name: `Next day, ${shortDateLabel(nextDay)}` })
		.click();

	await expect(
		page.getByText(`Copied to ${shortDateLabel(nextDay)}`, { exact: true }),
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
	await expect(listDay(page, nextDay)).toHaveText(
		/Supper[\s\S]*Dinner - Meatless/,
	);
	await expect(listDay(page, tomorrow)).toHaveText(
		/Lunch[\s\S]*Dinner - Meatless[\s\S]*Dessert/,
	);
});

// Opens the Duplicate to sheet from the meal's ⋯ on a phone list card.
const openPhoneDuplicate = async (page: Page) => {
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Duplicate…' })
		.click();
	const sheet = pickerFor(page, 'Duplicate to');
	await expect(sheet).toBeVisible();
	return sheet;
};

test('Duplicate… in a phone list card’s ⋯ menu opens the Duplicate to sheet and copies the meal after the meals on the day picked', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS), mealsOnDay(later, ['Supper'])],
	});
	await openList(page);

	const sheet = await openPhoneDuplicate(page);
	await expect(phoneMoreMenu(page, MEAL)).toBeHidden();
	await (await mealPickerDay(sheet, tomorrow, later)).click();

	await expect(sheet).toBeHidden();
	await expect(
		page.getByText(`Copied to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
	await expect(listDay(page, later)).toHaveText(
		/Supper[\s\S]*Dinner - Meatless/,
	);
	await expect(listDay(page, tomorrow)).toHaveText(
		/Lunch[\s\S]*Dinner - Meatless[\s\S]*Dessert/,
	);
});

test('Duplicate… from a phone list card onto the meal’s own day adds the copy after that day’s meals', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS)],
	});
	await openList(page);

	const sheet = await openPhoneDuplicate(page);
	await pickerDay(sheet, tomorrow).click();

	await expect(
		page.getByText(`Copied to ${shortDateLabel(tomorrow)}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).toHaveText(
		/Lunch[\s\S]*Dinner - Meatless[\s\S]*Dessert[\s\S]*Dinner - Meatless/,
	);
});

test('Duplicate… from a phone list card to a day past the end of the list still says where the copy went', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const offTheList = pastTheList();
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, [MEAL])],
	});
	await openList(page);

	const sheet = await openPhoneDuplicate(page);
	await (await mealPickerDay(sheet, tomorrow, offTheList)).click();

	await expect(
		page.getByText(`Copied to ${shortDateLabel(offTheList)}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).toContainText(MEAL);
});
