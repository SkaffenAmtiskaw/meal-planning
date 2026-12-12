import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const TODAY_MEAL = "Eos's Dawn Porridge";
const LATER_MEAL = "Hyperion's Sun-Dried Tomato Tart";
/**
 * Past the days the list draws when it opens on today, three weeks past the
 * twentieth day after it, so only scrolling adds the meal's day.
 */
const WEEKS_AHEAD = 8;
const SCROLL_STEP_PX = 300;

test('scrolling the list down reaches a meal past the days it opened with', async ({
	context,
	page,
}) => {
	const now = DateTime.now();
	const later = now.plus({ weeks: WEEKS_AHEAD });
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(now, TODAY_MEAL), ...mealOn(later, LATER_MEAL)],
	});
	await openList(page);
	const todayMeal = page.getByText(TODAY_MEAL);
	await expect(todayMeal).toBeInViewport();

	await todayMeal.hover();
	const laterMeal = listDay(page, later).getByText(LATER_MEAL);
	// Each step is shorter than the list's height, so the meal can't be scrolled past between checks.
	await expect(async () => {
		await page.mouse.wheel(0, SCROLL_STEP_PX);
		await expect(laterMeal).toBeInViewport({ timeout: 200 });
	}).toPass({ intervals: [100] });
});
