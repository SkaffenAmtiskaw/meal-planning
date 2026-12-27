import { DateTime } from 'luxon';

import { getWeekStart } from '@/_utils/weekStart';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { mealModalDate, shortDateLabel } from './_helpers/calendarLabels';
import { mealModal, pickerFor } from './_helpers/mealModal';
import { mealsIn } from './_helpers/mealsIn';
import { mealsOnDay } from './_helpers/mealsOnDay';

test('Duplicate… copies a meal after the meals on the day picked, and leaves the modal on the original', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	// Next week's Monday and Tuesday: always ahead of today, and in one week view.
	const monday = getWeekStart(DateTime.now()).plus({
		days: 8,
	}) as DateTime<true>;
	const tuesday = monday.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [
			mealsOnDay(monday, ['Breakfast', 'Dinner']),
			mealsOnDay(tuesday, ['Lunch']),
		],
	});
	await page.getByText('Week', { exact: true }).click();
	await page.getByRole('button', { name: 'Next' }).click();

	await mealsIn(page, monday, 2).getByText('Dinner').click();
	const modal = mealModal(page, 'Dinner');
	await modal.getByRole('button', { name: 'Duplicate…' }).click();
	await pickerFor(page, 'Duplicate to')
		.getByRole('button', { name: `Next day, ${shortDateLabel(tuesday)}` })
		.click();

	await expect(
		page.getByText(`Copied to ${shortDateLabel(tuesday)}`, { exact: true }),
	).toBeVisible();
	await expect(mealsIn(page, tuesday, 2)).toHaveText(['Lunch', 'Dinner']);
	await expect(mealsIn(page, monday, 2)).toHaveText(['Breakfast', 'Dinner']);
	await expect(
		modal.getByText(mealModalDate(monday), { exact: true }),
	).toBeVisible();
	await expect(modal.getByRole('button', { name: 'Undo' })).toHaveCount(0);
});
