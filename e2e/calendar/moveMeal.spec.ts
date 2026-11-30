import { DateTime } from 'luxon';

import { getWeekStart } from '@/_utils/weekStart';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName, weekCellName } from './_helpers/calendarLabels';
import { mealModal } from './_helpers/mealModal';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEALS = ['Breakfast', 'Dinner', 'Dessert'];

const shortDate = (date: DateTime) =>
	date.toFormat('ccc, MMM d', { locale: 'en-US' });

// The meals a week view column shows, in order.
const mealsIn = (page: Page, date: DateTime, count: number) =>
	page
		.getByRole('gridcell', { name: weekCellName(date, count) })
		.getByText(/^(Breakfast|Lunch|Dinner|Dessert)$/);

test('Move to… moves a meal after the meals on its new day, and Undo puts it back in its old place', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	// Next week's Monday and Tuesday: always ahead of today, and in one week view.
	const monday = getWeekStart(DateTime.now()).plus({
		days: 8,
	}) as DateTime<true>;
	const tuesday = monday.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(monday, MEALS), mealsOnDay(tuesday, ['Lunch'])],
	});
	await page.getByText('Week', { exact: true }).click();
	await page.getByRole('button', { name: 'Next' }).click();

	await mealsIn(page, monday, 3).getByText('Dinner').click();
	const modal = mealModal(page, 'Dinner');
	await modal.getByRole('button', { name: 'Move to…' }).click();
	await page
		.getByRole('dialog', { name: 'Move to…' })
		.getByRole('button', { name: `Next day, ${shortDate(tuesday)}` })
		.click();

	await expect(
		page.getByText(`Moved to ${shortDate(tuesday)}`, { exact: true }),
	).toBeVisible();
	await expect(modal.getByRole('button', { name: 'Undo' })).toBeVisible();
	await expect(
		modal.getByText(dayFullName(tuesday), { exact: true }),
	).toBeVisible();
	await expect(mealsIn(page, tuesday, 2)).toHaveText(['Lunch', 'Dinner']);
	await expect(mealsIn(page, monday, 2)).toHaveText(['Breakfast', 'Dessert']);

	await modal.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDate(monday)}`, { exact: true }),
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden();
	await expect(
		modal.getByText(dayFullName(monday), { exact: true }),
	).toBeVisible();
	await expect(mealsIn(page, monday, 3)).toHaveText(MEALS);
	await expect(mealsIn(page, tuesday, 1)).toHaveText(['Lunch']);

	await modal.getByRole('button', { name: 'Move to…' }).click();
	await page
		.getByRole('dialog', { name: 'Move to…' })
		.getByRole('button', { name: `Next day, ${shortDate(tuesday)}` })
		.click();
	await expect(mealsIn(page, tuesday, 2)).toHaveText(['Lunch', 'Dinner']);
	await page.keyboard.press('Escape');

	await expect(modal).toBeHidden();
	await expect(
		page
			.getByRole('gridcell', { name: weekCellName(tuesday, 2) })
			.locator(':focus'),
	).toHaveText('Dinner');
});
