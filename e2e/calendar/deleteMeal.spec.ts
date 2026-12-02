import { DateTime } from 'luxon';

import { newId } from '#factories/id';
import { getWeekStart } from '@/_utils/weekStart';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { recipePath } from '../_helpers/plannerPaths';
import { weekCellName } from './_helpers/calendarLabels';
import { mealModal } from './_helpers/mealModal';
import { mealsIn } from './_helpers/mealsIn';

const dish = (name: string) => ({ _id: newId(), name });

test('Delete meal deletes a meal from edit mode at once, even with unsaved changes, and Undo puts it back as saved, in its old place', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	// Next week's Tuesday: always ahead of today, and in one week view.
	const tuesday = getWeekStart(DateTime.now()).plus({
		days: 9,
	}) as DateTime<true>;
	const recipeId = newId();
	const planner = await openPlannerCalendar(page, context, {
		saved: [
			{
				_id: recipeId,
				name: 'Chilaquiles Verdes',
				ingredients: ['tortillas', 'salsa verde'],
				instructions: ['Simmer the chips in the salsa'],
			},
		],
		calendar: [
			{
				date: tuesday.toISODate(),
				meals: [
					{ _id: newId(), name: 'Breakfast', dishes: [dish('Toast')] },
					{
						_id: newId(),
						name: 'Dinner',
						dishes: [
							dish('Refried Beans'),
							{ _id: newId(), name: 'Chilaquiles Verdes', source: recipeId },
						],
					},
					{ _id: newId(), name: 'Dessert', dishes: [dish('Flan')] },
				],
			},
		],
	});
	await page.getByText('Week', { exact: true }).click();
	await page.getByRole('button', { name: 'Next' }).click();

	await mealsIn(page, tuesday, 3).getByText('Dinner').click();
	await mealModal(page, 'Dinner')
		.getByRole('button', { name: 'Edit meal' })
		.click();
	const form = page.getByRole('dialog', { name: 'Edit Meal' });
	await form
		.getByRole('textbox', { name: 'Dish name' })
		.first()
		.fill('Black Beans');
	await form.getByRole('button', { name: 'Delete meal' }).click();

	await expect(form).toBeHidden();
	await expect(
		page.getByRole('dialog', { name: 'Discard your changes to this meal?' }),
	).toBeHidden();
	await expect(page.getByText('Deleted Dinner', { exact: true })).toBeVisible();
	await expect(page.getByText('Black Beans')).toBeHidden();
	await expect(mealsIn(page, tuesday, 2)).toHaveText(['Breakfast', 'Dessert']);
	await expect(
		page.getByRole('gridcell', { name: weekCellName(tuesday, 2) }),
	).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText('Restored Dinner', { exact: true }),
	).toBeVisible();
	await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden();
	await expect(mealsIn(page, tuesday, 3)).toHaveText([
		'Breakfast',
		'Dinner',
		'Dessert',
	]);
	await expect(
		page
			.getByRole('gridcell', { name: weekCellName(tuesday, 3) })
			.locator(':focus'),
		// A week card lists its dishes after its name.
	).toContainText('Dinner');
	await expect(mealModal(page, 'Dinner')).toBeHidden();

	await mealsIn(page, tuesday, 3).getByText('Dinner').click();
	const modal = mealModal(page, 'Dinner');
	await expect(modal.getByText('Refried Beans')).toBeVisible();
	await expect(modal.getByText('Black Beans')).toBeHidden();
	await expect(
		modal.getByRole('link', { name: 'Chilaquiles Verdes' }),
	).toHaveAttribute('href', recipePath(planner._id, recipeId));
});
