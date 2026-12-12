import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const TODAY_MEAL = "Selene's Moonlit Rice Pudding";
const EARLIER_MEAL = "Helios's Charred Pepper Stew";
const SCROLL_STEP_PX = 300;
/**
 * Further back than the lists draw when they open on today: two weeks before
 * it, and a batch or two of three weeks more where those days are within a
 * screen of the top.
 */
const DAYS_BEFORE_THE_LIST = 70;

test('scrolling the list up reaches a meal before the days it opened with', async ({
	context,
	page,
}) => {
	const now = DateTime.now();
	const earlier = now.minus({ days: DAYS_BEFORE_THE_LIST });
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(now, TODAY_MEAL), ...mealOn(earlier, EARLIER_MEAL)],
	});
	await openList(page);
	const todayMeal = page.getByText(TODAY_MEAL);
	await expect(todayMeal).toBeInViewport();
	// Only scrolling can draw the meal's day.
	await expect(listDay(page, earlier)).toHaveCount(0);

	await todayMeal.hover();
	const earlierMeal = listDay(page, earlier).getByText(EARLIER_MEAL);
	// Each step is shorter than the list's height, so the meal can't be scrolled past between checks.
	await expect(async () => {
		await page.mouse.wheel(0, -SCROLL_STEP_PX);
		await expect(earlierMeal).toBeInViewport({ timeout: 200 });
	}).toPass({ intervals: [100] });
});
