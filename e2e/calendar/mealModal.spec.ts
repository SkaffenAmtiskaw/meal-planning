import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import {
	dayFullName,
	monthCellName,
	weekCellName,
} from './_helpers/calendarLabels';
import {
	expectLinkedMeal,
	LINKED_MEAL,
	openCalendarWithLinkedMeal,
} from './_helpers/linkedMeal';
import { mealOn } from './_helpers/mealOn';

const PLAIN_MEAL = 'Hecate Crossroads Supper';

// Finding the dialog by the meal's name also checks that a screen reader announces it.
const mealModal = (page: Page, name: string) =>
	page.getByRole('dialog', { name });

test('the meal modal opens from month view with the meal, its date and its dish links', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const now = DateTime.now();
	const recipeHref = await openCalendarWithLinkedMeal(page, context, now);

	await page
		.getByRole('gridcell', { name: monthCellName(now, 1) })
		.getByText(LINKED_MEAL.name)
		.click();

	const modal = mealModal(page, LINKED_MEAL.name);
	await expect(
		modal.getByRole('heading', { name: LINKED_MEAL.name }),
	).toBeVisible();
	await expect(
		modal.getByText(dayFullName(now), { exact: true }),
	).toBeVisible();
	await expectLinkedMeal(modal, recipeHref);

	await modal.getByRole('button', { name: 'Close' }).click();
	await expect(modal).toBeHidden();
});

test('the meal modal opens from week view for a meal with no description, and Esc closes it', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const now = DateTime.now();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(now, PLAIN_MEAL),
	});

	// The switcher's radio inputs are hidden, so a user clicks, and the spec finds, each option's text.
	await page.getByText('Week', { exact: true }).click();
	await page
		.getByRole('gridcell', { name: weekCellName(now, 1) })
		.getByText(PLAIN_MEAL)
		.click();

	const modal = mealModal(page, PLAIN_MEAL);
	await expect(modal.getByRole('heading', { name: PLAIN_MEAL })).toBeVisible();
	await expect(
		modal.getByText(dayFullName(now), { exact: true }),
	).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(modal).toBeHidden();
});
