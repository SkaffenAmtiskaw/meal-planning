import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

test('Move up in a phone list card’s ⋯ sheet moves the meal before the one above it, with no bar', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, ['Lunch', MEAL])],
	});
	await openList(page);

	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: /^Move up/ })
		.click();

	await expect(phoneMoreMenu(page, MEAL)).toBeHidden();
	await expect(listDay(page, tomorrow)).toHaveText(
		/Dinner - Meatless[\s\S]*Lunch/,
	);
	await expect(page.getByTestId('snackbar-root')).toHaveText('');
});
