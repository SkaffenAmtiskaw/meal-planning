import { DateTime } from 'luxon';

import { newId } from '#factories/id';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName } from './_helpers/calendarLabels';
import { fillMealForm, saveMealForm } from './_helpers/mealForm';
import { mealOn } from './_helpers/mealOn';

const MEAL = 'Dinner - Meatless';
const RENAMED = 'Taco Night';

const dish = (name: string) => ({ _id: newId(), name });

// A day in either list, found by its full date.
const listDay = (page: Page, date: DateTime) =>
	page.getByRole('listitem', { name: dayFullName(date) });

const editButton = (page: Page, name: string) =>
	page.getByRole('button', { name: `Edit ${name}` });

const openList = async (page: Page) => {
	// The switcher's radio inputs are hidden, so a user clicks, and the spec finds, each option's text.
	await page.getByText('List', { exact: true }).click();
};

test('Edit on a desktop list card saves the meal from its form, and the card shows under its new day with focus on its Edit button', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editButton(page, MEAL).click();
	await fillMealForm(
		page,
		{ date: later.toISODate(), name: RENAMED },
		'Edit Meal',
	);
	await saveMealForm(page, 'Edit Meal');

	await expect(page.getByRole('dialog', { name: 'Edit Meal' })).toBeHidden();
	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(listDay(page, later)).toContainText(RENAMED);
	await expect(listDay(page, tomorrow)).not.toContainText(RENAMED);
	await expect(
		listDay(page, later).getByRole('button', { name: `Edit ${RENAMED}` }),
	).toBeFocused();
});

test('a save that moves a meal past the end of the desktop list takes its card off the list, with focus on the day it was on', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	// The list ends on the twentieth day after today.
	const pastTheList = DateTime.now().plus({ days: 25 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editButton(page, MEAL).click();
	await fillMealForm(page, { date: pastTheList.toISODate() }, 'Edit Meal');
	await saveMealForm(page, 'Edit Meal');

	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(page.getByText(MEAL)).toHaveCount(0);
	await expect(listDay(page, tomorrow)).toBeFocused();
});

test('Cancel with unsaved changes on a desktop list card asks first, and Discard changes leaves the meal as it was', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editButton(page, MEAL).click();
	await fillMealForm(page, { name: RENAMED }, 'Edit Meal');
	await page.getByRole('button', { name: 'Cancel' }).click();
	const question = page.getByRole('dialog', {
		name: 'Discard your changes to this meal?',
	});
	await question.getByRole('button', { name: 'Discard changes' }).click();

	await expect(page.getByRole('dialog', { name: 'Edit Meal' })).toBeHidden();
	await expect(listDay(page, tomorrow)).toContainText(MEAL);
	await expect(page.getByText(RENAMED)).toHaveCount(0);
	await expect(editButton(page, MEAL)).toBeFocused();
});

test('the Edit pill on a phone list card saves the meal from the phone edit sheet', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editButton(page, MEAL).click();
	await fillMealForm(page, { name: RENAMED }, 'Edit Meal');
	await saveMealForm(page, 'Edit Meal');

	await expect(page.getByRole('dialog', { name: 'Edit Meal' })).toBeHidden();
	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(listDay(page, tomorrow)).toContainText(RENAMED);
	await expect(editButton(page, RENAMED)).toBeFocused();
});

test('Delete meal on the phone edit sheet deletes the meal at once, even with unsaved changes, and Undo puts it back as saved, in its old place', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [
			{
				date: tomorrow.toISODate(),
				meals: [
					{ _id: newId(), name: 'Lunch', dishes: [dish('Soup')] },
					{ _id: newId(), name: MEAL, dishes: [dish('Refried Beans')] },
					{ _id: newId(), name: 'Dessert', dishes: [dish('Flan')] },
				],
			},
		],
	});
	await openList(page);
	const day = listDay(page, tomorrow);

	await editButton(page, MEAL).click();
	const sheet = page.getByRole('dialog', { name: 'Edit Meal' });
	// A dish name would open its search list, which closes on the tap and moves Delete meal out from under it.
	await sheet.getByRole('textbox', { name: 'Meal name' }).fill(RENAMED);
	await sheet.getByRole('button', { name: 'Delete meal' }).click();

	await expect(sheet).toBeHidden();
	await expect(
		page.getByRole('dialog', { name: 'Discard your changes to this meal?' }),
	).toBeHidden();
	await expect(
		page.getByText(`Deleted ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(day.getByText(MEAL)).toHaveCount(0);
	await expect(day).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Restored ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(day).toHaveText(/Lunch[\s\S]*Dinner - Meatless[\s\S]*Dessert/);
	await expect(day.getByText('Refried Beans')).toBeVisible();
	await expect(day.getByText(RENAMED)).toHaveCount(0);
	await expect(day.locator(':focus')).toContainText(MEAL);
});
