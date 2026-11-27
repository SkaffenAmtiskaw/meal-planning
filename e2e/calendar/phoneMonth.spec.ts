import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName, monthCellName } from './_helpers/calendarLabels';
import {
	expectLinkedMeal,
	LINKED_MEAL,
	openCalendarWithLinkedMeal,
} from './_helpers/linkedMeal';
import { mealOn } from './_helpers/mealOn';

const MEAL_NAME = "Hades' Pomegranate Glaze";

test("phone month view shows the day's meals", {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now(), MEAL_NAME),
	});

	// The phone grid marks a day's meals with dots, so the meal's name shows only in the agenda.
	await expect(page.getByText(MEAL_NAME)).toBeVisible();
});

test("phone month agenda shows a tapped day's meal and links its dishes", {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const now = DateTime.now();
	// A day this month other than today, so the agenda only shows the meal after the tap.
	const mealDay =
		now.day === 1 ? now.plus({ days: 1 }) : now.minus({ days: 1 });
	const recipeHref = await openCalendarWithLinkedMeal(page, context, mealDay);

	await page.getByRole('button', { name: monthCellName(mealDay, 1) }).click();

	await expect(
		page.getByText(dayFullName(mealDay), { exact: true }),
	).toBeVisible();
	// The agenda card has no role or name to find it by.
	const card = page
		.getByTestId('meal-card')
		.filter({ hasText: LINKED_MEAL.name });
	await expectLinkedMeal(card, recipeHref);
});
