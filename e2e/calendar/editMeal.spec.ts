import { DateTime } from 'luxon';

import { newId } from '#factories/id';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { mealModal, openMealAction } from './_helpers/mealModal';

const MEAL = 'Baba Yaga Borscht';
const RENAMED = "Koschei's Deathless Borscht";

test('Edit meal saves a new name and dish, and the read view and the calendar show them', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [
			{
				date: tomorrow.toISODate(),
				meals: [
					{
						_id: newId(),
						name: MEAL,
						dishes: [{ _id: newId(), name: 'Beet Soup' }],
					},
				],
			},
		],
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();

	const form = page.getByRole('dialog', { name: 'Edit Meal' });
	await form.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	await form.getByRole('textbox', { name: 'Dish name' }).fill('Beet Stew');
	await form.getByRole('button', { name: 'Save changes' }).click();

	const modal = mealModal(page, RENAMED);
	await expect(modal.getByText('Beet Stew', { exact: true })).toBeVisible();
	await expect(modal.getByRole('button', { name: 'Edit meal' })).toBeVisible();
	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(
		page.getByRole('gridcell', { name: monthCellName(tomorrow, 1) }),
	).toContainText(RENAMED);
});
