import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { moreButton } from './_helpers/listMoreMenu';
import { pickerFor } from './_helpers/mealModal';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';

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
