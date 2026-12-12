import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';
import { pastTheList } from './_helpers/pastTheList';

const TODAY_MEAL = "Eos's Dawn Porridge";
const LATER_MEAL = "Hyperion's Sun-Dried Tomato Tart";
const SCROLL_STEP_PX = 300;

test('scrolling the list down reaches a meal past the days it opened with', async ({
	context,
	page,
}) => {
	const now = DateTime.now();
	const later = pastTheList();
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(now, TODAY_MEAL), ...mealOn(later, LATER_MEAL)],
	});
	await openList(page);
	const todayMeal = page.getByText(TODAY_MEAL);
	await expect(todayMeal).toBeInViewport();
	// Only scrolling can draw the meal's day.
	await expect(listDay(page, later)).toHaveCount(0);

	await todayMeal.hover();
	const laterMeal = listDay(page, later).getByText(LATER_MEAL);
	// Each step is shorter than the list's height, so the meal can't be scrolled past between checks.
	await expect(async () => {
		await page.mouse.wheel(0, SCROLL_STEP_PX);
		await expect(laterMeal).toBeInViewport({ timeout: 200 });
	}).toPass({ intervals: [100] });
});
