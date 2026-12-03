import { DateTime } from 'luxon';

import { newId } from '#factories/id';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName, weekCellName } from './_helpers/calendarLabels';
import { mealModal } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';

const MEAL_NAME = "Cinderella's Pumpkin Soup";
const DISH_NAME = 'Roasted Pumpkin';

test('read-only member sees meals and no write controls on desktop', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const now = DateTime.now();
	const [day] = mealOn(now, MEAL_NAME);
	await openPlannerCalendar(page, context, {
		accessLevel: 'read',
		calendar: [
			{
				...day,
				meals: [
					{ ...day.meals[0], dishes: [{ _id: newId(), name: DISH_NAME }] },
				],
			},
		],
	});

	const monthToday = page.getByRole('gridcell', {
		name: monthCellName(now, 1),
	});
	await expect(monthToday).toContainText(MEAL_NAME);
	await expect(page.getByRole('button', { name: 'Add Meal' })).toHaveCount(0);

	await monthToday.getByText(MEAL_NAME).click();
	const modal = mealModal(page, MEAL_NAME);
	await expect(modal).toContainText(DISH_NAME);
	await expect(
		modal.getByRole('button', { name: /^(Edit|Add) note$/ }),
	).toHaveCount(0);
	await expect(modal.getByRole('button', { name: 'Move to…' })).toHaveCount(0);
	await expect(modal.getByRole('button', { name: 'Duplicate…' })).toHaveCount(
		0,
	);
	await expect(modal.getByRole('button', { name: 'Edit meal' })).toHaveCount(0);
	await page.keyboard.press('Escape');
	await expect(modal).toBeHidden();

	// The switcher's radio inputs are hidden, so a user clicks, and the spec finds, each option's text.
	await page.getByText('Week', { exact: true }).click();
	const weekToday = page.getByRole('gridcell', { name: weekCellName(now, 1) });
	await expect(weekToday).toContainText(MEAL_NAME);

	await page.getByText('List', { exact: true }).click();
	const todayRow = page.getByRole('listitem').filter({ hasText: MEAL_NAME });
	await expect(todayRow).toBeVisible();
	// The row's add control has no accessible name and shows only on hover, so a count of all buttons is what catches it.
	await expect(todayRow.getByRole('button')).toHaveCount(0);
	// A day with no meals offers an "Add meal" button instead.
	await expect(page.getByText('Add meal', { exact: true })).toHaveCount(0);
});

test('read-only member sees meals and no write controls on phone', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		accessLevel: 'read',
		calendar: mealOn(DateTime.now(), MEAL_NAME),
	});

	await expect(page.getByText(MEAL_NAME)).toBeVisible();
	await expect(page.getByRole('button', { name: 'Add Meal' })).toHaveCount(0);
	await expect(
		page.getByRole('button', { name: `Edit ${MEAL_NAME}` }),
	).toHaveCount(0);
	await expect(
		page.getByRole('button', { name: `More actions for ${MEAL_NAME}` }),
	).toHaveCount(0);
});
