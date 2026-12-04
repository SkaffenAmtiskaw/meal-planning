import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { openList } from './_helpers/openList';
import { pickerDay } from './_helpers/pickerDay';

const MEAL = 'Dinner - Meatless';
const MEALS = ['Lunch', MEAL, 'Dessert'];

const moveTo = (page: Page, name: string) =>
	page.getByRole('button', { name: `Move to…, ${name}` });

// The picker Move to… opens: a popover named after its button on desktop, and a sheet titled "Move to" on a phone.
const movePicker = (page: Page) =>
	page.getByRole('dialog', { name: /^Move to/ });

test('Move to… on a desktop list card moves the meal after the meals on its new day, and Undo puts it back in its old place', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, MEALS), mealsOnDay(later, ['Supper'])],
	});
	await openList(page);

	await moveTo(page, MEAL).click();
	await pickerDay(movePicker(page), later).click();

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
	// The list ends on the twentieth day after today.
	const pastTheList = DateTime.now().plus({ days: 25 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(tomorrow, [MEAL])],
	});
	await openList(page);

	await moveTo(page, MEAL).click();
	const picker = movePicker(page);
	if (!pastTheList.hasSame(tomorrow, 'month')) {
		await picker.getByRole('button', { name: 'Next month' }).click();
	}
	await pickerDay(picker, pastTheList).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(pastTheList)}`, { exact: true }),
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

	await moveTo(page, MEAL).click();
	const sheet = page.getByRole('dialog', { name: 'Move to', exact: true });
	await expect(sheet).toBeVisible();
	await pickerDay(sheet, later).click();

	await expect(sheet).toBeHidden();
	await expect(
		page.getByText(`Moved to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(listDay(page, later)).toHaveText(
		/Supper[\s\S]*Dinner - Meatless/,
	);
	await expect(listDay(page, tomorrow)).not.toContainText(MEAL);
});
