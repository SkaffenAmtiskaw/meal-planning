import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL_NAME = "Selene's Moonlit Risotto";

test('the list opens on a selected day months from today', async ({
	context,
	page,
}) => {
	// Next moves the selected day a month at a time, so a 31st can land on an earlier day than four months at once would.
	let selected = DateTime.now();
	for (let press = 0; press < 4; press++) {
		selected = selected.plus({ months: 1 });
	}
	await openPlannerCalendar(page, context, {
		calendar: mealOn(selected, MEAL_NAME),
	});
	const next = page.getByRole('button', { name: 'Next' });
	for (let press = 0; press < 4; press++) {
		await next.click();
	}

	await openList(page);

	await expect(page.getByText(MEAL_NAME)).toBeInViewport();
});
