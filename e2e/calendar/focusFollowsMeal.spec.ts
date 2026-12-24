import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthLabel, shortDateLabel } from './_helpers/calendarLabels';
import { isAtListTop } from './_helpers/isAtListTop';
import { lastDrawnDay } from './_helpers/lastDrawnDay';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';
import { listEditButton } from './_helpers/listEditButton';
import { listMealCard } from './_helpers/listMealCard';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { fillMealForm, saveMealForm } from './_helpers/mealForm';
import { mealOn } from './_helpers/mealOn';
import { monthsAhead } from './_helpers/monthsAhead';
import { openList } from './_helpers/openList';

const MEAL = "Hermes' Winged Wrap";

const mealCard = (page: Page, date: DateTime) => listMealCard(page, date, MEAL);

const editButton = (page: Page, date: DateTime) =>
	listEditButton(page, date, MEAL);

const editDateTo = async (page: Page, from: DateTime, to: DateTime<true>) => {
	await editButton(page, from).click();
	await fillMealForm(page, { date: to.toISODate() }, 'Edit Meal');
	await saveMealForm(page, 'Edit Meal');
};

test("an edit that moves the meal to a day months away takes the list there with the meal's Edit button focused", async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const far = monthsAhead();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editDateTo(page, tomorrow, far);

	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(editButton(page, far)).toBeFocused();
	// Checked once, as soon as focus lands, so a smooth scroll still on its way fails.
	expect(await isAtListTop(page, far)).toBe(true);
	// A restart around the far day leaves the meal's old day undrawn.
	await expect(listDay(page, tomorrow)).toHaveCount(0);
});

test('an edit on the phone sheet that moves the meal to a nearby day focuses its Edit pill there, with no restart', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await editDateTo(page, tomorrow, later);

	await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
	await expect(editButton(page, later)).toBeFocused();
	await expect(listDay(page, tomorrow)).toHaveCount(1);
});

test('Move to… a day months away takes the list there with the meal focused, and Undo takes it back to the old day', async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const far = monthsAhead();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, far)).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(far)}`, { exact: true }),
	).toBeVisible();
	await expect(mealCard(page, far)).toBeFocused();
	// Checked once, as soon as focus lands, so a smooth scroll still on its way fails.
	expect(await isAtListTop(page, far)).toBe(true);
	// A restart around the far day leaves the meal's old day undrawn.
	await expect(listDay(page, tomorrow)).toHaveCount(0);

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDateLabel(tomorrow)}`, {
			exact: true,
		}),
	).toBeVisible();
	await expect(mealCard(page, tomorrow)).toBeFocused();
	expect(await isAtListTop(page, tomorrow)).toBe(true);
});

test('Move to… a day in another month takes the phone month view to that day, with the meal listed and focused', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	// The phone month view opens with today selected, so the spec never taps a day.
	const today = DateTime.now() as DateTime<true>;
	const far = monthsAhead();
	await openPlannerCalendar(page, context, { calendar: mealOn(today, MEAL) });

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, far)).click();

	await expect(
		page.getByRole('button', { name: monthLabel(far) }),
	).toBeVisible();
	await expect(listDayHeading(page, far)).toBeVisible();
	await expect(
		page.getByTestId('meal-card').filter({ hasText: MEAL }),
	).toBeFocused();
});

test('Move to… a day the list draws far below its top only moves focus to the meal there', async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	const drawnFar = lastDrawnDay();
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);

	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, drawnFar)).click();

	await expect(
		page.getByText(`Moved to ${shortDateLabel(drawnFar)}`, { exact: true }),
	).toBeVisible();
	await expect(mealCard(page, drawnFar)).toBeFocused();
	// A restart around the far day would leave the meal's old day undrawn.
	await expect(listDay(page, tomorrow)).toHaveCount(1);
});
