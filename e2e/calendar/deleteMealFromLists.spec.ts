import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { moreButton, phoneMoreMenu } from './_helpers/listMoreMenu';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = 'Dinner - Meatless';

test('Delete meal in a desktop list card’s ⋯ menu deletes the day’s only meal, leaving Add meal, and Undo puts it back', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await moreButton(page, MEAL).click();
	await page.getByRole('menuitem', { name: 'Delete meal' }).click();

	await expect(
		page.getByText(`Deleted ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).not.toContainText(MEAL);
	await expect(listDay(page, tomorrow)).toContainText('Add meal');

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Restored ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).toContainText(MEAL);
});

test('Delete meal in a phone list card’s ⋯ menu sheet deletes the day’s only meal, leaving No meals planned, and Undo puts it back', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Delete meal' })
		.click();

	await expect(phoneMoreMenu(page, MEAL)).toBeHidden();
	await expect(
		page.getByText(`Deleted ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).not.toContainText(MEAL);
	await expect(listDay(page, tomorrow)).toContainText('No meals planned');

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Restored ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).toContainText(MEAL);
});
