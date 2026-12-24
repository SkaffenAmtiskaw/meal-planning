import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import {
	moreButton,
	openPhoneDuplicate,
	phoneMoreMenu,
} from './_helpers/listMoreMenu';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { fillMealForm, saveMealForm } from './_helpers/mealForm';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { pickerDay } from './_helpers/pickerDay';

const MEAL = 'Dinner - Meatless';
const RENAMED = 'Taco Night';

// The phone month view opens with today selected, so these specs plan today's meals and never tap a day.
const today = () => DateTime.now() as DateTime<true>;

// The agenda's cards, in order. The phone grid marks meals with dots, so every meal card on the page is the agenda's, and a card has no role or name to find it by.
const agendaCards = (page: Page) => page.getByTestId('meal-card');

test('Edit on an agenda card saves the meal from the phone edit sheet', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), ['Lunch', MEAL])],
	});

	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await fillMealForm(page, { name: RENAMED }, 'Edit Meal');
	await saveMealForm(page, 'Edit Meal');

	await expect(page.getByRole('dialog', { name: 'Edit Meal' })).toBeHidden();
	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(agendaCards(page)).toHaveText([/Lunch/, /Taco Night/]);
});

test('Move to… on an agenda card takes the agenda to the new day’s meals, and Undo takes it back to the old day’s, with the meal after the other one', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const later = day.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [
			mealsOnDay(day, ['Lunch', MEAL]),
			mealsOnDay(later, ['Breakfast']),
		],
	});

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, later)).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(agendaCards(page)).toHaveText([
		/Breakfast/,
		/Dinner - Meatless/,
	]);

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDateLabel(day)}`, { exact: true }),
	).toBeVisible();
	await expect(agendaCards(page)).toHaveText([/Lunch/, /Dinner - Meatless/]);
});

test('Duplicate… from an agenda card onto the same day adds the copy to the agenda', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, ['Lunch', MEAL])],
	});

	const sheet = await openPhoneDuplicate(page, MEAL);
	await pickerDay(sheet, day).click();

	await expect(
		page.getByText(`Copied to ${shortDateLabel(day)}`, { exact: true }),
	).toBeVisible();
	await expect(agendaCards(page)).toHaveText([
		/Lunch/,
		/Dinner - Meatless/,
		/Dinner - Meatless/,
	]);
});

test('Move up in an agenda card’s ⋯ sheet moves the meal before the one above it', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), ['Lunch', MEAL])],
	});

	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: /^Move up/ })
		.click();

	await expect(phoneMoreMenu(page, MEAL)).toBeHidden();
	await expect(agendaCards(page)).toHaveText([/Dinner - Meatless/, /Lunch/]);
});

test('Delete meal in an agenda card’s ⋯ sheet on the day’s only meal leaves Nothing planned yet, and Undo puts it back', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), [MEAL])],
	});

	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Delete meal' })
		.click();

	await expect(
		page.getByText(`Deleted ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(agendaCards(page)).toHaveCount(0);
	await expect(
		page.getByText('Nothing planned yet', { exact: true }),
	).toBeVisible();

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Restored ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(agendaCards(page)).toHaveText([/Dinner - Meatless/]);
});
