import { DateTime } from 'luxon';

import { newId } from '#factories/id';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';

const MEAL_NAME = "Persephone's Pomegranate Supper";
const DISH_NAME = 'Pomegranate Salad';
const NOTE = 'Seeds from two fruits';

test('adds a note to a dish from the meal modal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const now = DateTime.now();
	await openPlannerCalendar(page, context, {
		calendar: [
			{
				date: now.toISODate(),
				meals: [
					{
						_id: newId(),
						name: MEAL_NAME,
						dishes: [{ _id: newId(), name: DISH_NAME }],
					},
				],
			},
		],
	});

	await page
		.getByRole('gridcell', { name: monthCellName(now, 1) })
		.getByText(MEAL_NAME)
		.click();
	const modal = page.getByRole('dialog', { name: MEAL_NAME });

	await modal.getByRole('button', { name: 'Add note' }).click();
	await modal
		.getByRole('textbox', { name: `Note for ${DISH_NAME}` })
		.fill(NOTE);
	await modal.getByRole('button', { name: 'Save note' }).click();

	await expect(modal.getByText(NOTE)).toBeVisible();
	await expect(modal.getByRole('button', { name: 'Edit note' })).toBeVisible();
});
