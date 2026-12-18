import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { beforeTheList } from './_helpers/beforeTheList';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const TODAY_MEAL = "Selene's Moonlit Rice Pudding";
const EARLIER_MEAL = "Helios's Charred Pepper Stew";
const SCROLL_STEP_PX = 300;
// Browsers round a scroll position to a whole pixel.
const ROUNDING_PX = 1;

test('scrolling the list up reaches a meal before the days it opened with', async ({
	context,
	page,
}) => {
	const now = DateTime.now();
	const earlier = beforeTheList();
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(now, TODAY_MEAL), ...mealOn(earlier, EARLIER_MEAL)],
	});
	await openList(page);
	const todayMeal = page.getByText(TODAY_MEAL);
	await expect(todayMeal).toBeInViewport();
	// Only scrolling can draw the meal's day.
	await expect(listDay(page, earlier)).toHaveCount(0);

	/**
	 * At the very top, browsers keep nothing still on their own as days are
	 * added above, so this shows the list holding the top day in place. The day
	 * is measured in the same task as the jump, before the batch can be drawn.
	 */
	const firstHeading = page.getByRole('heading', { level: 2 }).first();
	const before = await firstHeading.evaluate((heading) => {
		const day = heading.closest('li') as HTMLElement;
		const list = day.parentElement as HTMLElement;
		(list.parentElement as HTMLElement).scrollTop = 0;
		return {
			name: heading.getAttribute('aria-label') as string,
			top: day.getBoundingClientRect().top,
		};
	});
	const heldDay = page.getByRole('listitem').filter({
		has: page.getByRole('heading', { name: before.name, exact: true }),
	});
	// A batch above has been drawn once another day is first.
	await expect(firstHeading).not.toHaveAccessibleName(before.name);
	const after = await heldDay.evaluate(
		(day) => day.getBoundingClientRect().top,
	);
	expect(Math.abs(after - before.top)).toBeLessThanOrEqual(ROUNDING_PX);

	await heldDay.hover();
	const earlierMeal = listDay(page, earlier).getByText(EARLIER_MEAL);
	// Each step is shorter than the list's height, so the meal can't be scrolled past between checks.
	await expect(async () => {
		await page.mouse.wheel(0, -SCROLL_STEP_PX);
		await expect(earlierMeal).toBeInViewport({ timeout: 200 });
	}).toPass({ intervals: [100] });
});
