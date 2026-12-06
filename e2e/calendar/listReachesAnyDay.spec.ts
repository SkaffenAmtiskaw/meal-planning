import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthLabel } from './_helpers/calendarLabels';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';
import { pickerDay } from './_helpers/pickerDay';

const TODAY_MEAL = "Janus's Two-Faced Tart";
const FAR_MEAL = "Persephone's Pomegranate Salad";
const MONTHS_AHEAD = 6;

test('the list reaches a date picked months away, then Today brings it back', async ({
	context,
	page,
}) => {
	const now = DateTime.now();
	const far = now.plus({ months: MONTHS_AHEAD }).set({ day: 15 });
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(now, TODAY_MEAL), ...mealOn(far, FAR_MEAL)],
	});
	await openList(page);
	await expect(page.getByText(TODAY_MEAL)).toBeInViewport();

	// Desktop opens the picker from its Date field, and the phone from the month label.
	await page
		.getByRole('button', { name: 'Date' })
		.or(page.getByRole('button', { name: monthLabel(now) }))
		.click();
	const picker = page.getByRole('dialog');
	for (let month = 0; month < MONTHS_AHEAD; month++) {
		await picker.getByRole('button', { name: 'Next month' }).click();
	}
	await pickerDay(picker, far).click();

	await expect(page.getByText(FAR_MEAL)).toBeInViewport();

	await page.getByRole('button', { name: 'Today' }).click();

	await expect(page.getByText(TODAY_MEAL)).toBeInViewport();
});
