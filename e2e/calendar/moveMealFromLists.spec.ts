import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';
import { pastTheList } from './_helpers/pastTheList';

const MEAL = 'Dinner - Meatless';
const MEALS = ['Lunch', MEAL, 'Dessert'];

test('Move to… on a desktop list card moves the meal after the meals on its new day, and Undo puts it back in its old place', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS), mealsOnDay(later, ['Supper'])],
	});
	await openList(page);

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, tomorrow, later)).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, later)).toHaveText(
		/Supper[\s\S]*Dinner - Meatless/,
	);
	await expect(listDay(page, tomorrow)).not.toContainText(MEAL);

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDateLabel(tomorrow)}`, {
			exact: true,
		}),
	).toBeVisible();
	await expect(listDay(page, tomorrow)).toHaveText(
		/Lunch[\s\S]*Dinner - Meatless[\s\S]*Dessert/,
	);
	await expect(listDay(page, later)).not.toContainText(MEAL);
});

test('Move to… on a desktop list card to a day past the end of the list takes the meal off the list', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const offTheList = pastTheList();
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, [MEAL])],
	});
	await openList(page);

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, tomorrow, offTheList)).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(offTheList)}`, { exact: true }),
	).toBeVisible();
	await expect(page.getByText(MEAL)).toHaveCount(0);
});

test('the Move to… pill on a phone list card opens the picker as a sheet and moves the meal', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS), mealsOnDay(later, ['Supper'])],
	});
	await openList(page);

	await moveToButton(page, MEAL).click();
	const sheet = page.getByRole('dialog', { name: 'Move to', exact: true });
	await expect(sheet).toBeVisible();
	await (await movePickerDay(page, tomorrow, later)).click();

	await expect(sheet).toBeHidden();
	await expect(
		page.getByText(`Moved to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, later)).toHaveText(
		/Supper[\s\S]*Dinner - Meatless/,
	);
	await expect(listDay(page, tomorrow)).not.toContainText(MEAL);
});
