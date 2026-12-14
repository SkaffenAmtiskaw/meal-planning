import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { shortDateLabel } from './_helpers/calendarLabels';
import { isAtListTop } from './_helpers/isAtListTop';
import { listDay } from './_helpers/listDay';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { mealOn } from './_helpers/mealOn';
import { monthsAhead } from './_helpers/monthsAhead';
import { openList } from './_helpers/openList';

const MEAL = "Hermes' Winged Wrap";

/**
 * The meal's card in a list day. A meal card has no role or name, so the spec
 * finds it by its test id and checks focus on it.
 */
const mealCard = (page: Page, date: DateTime) =>
	listDay(page, date).getByTestId('meal-card').filter({ hasText: MEAL });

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
	await expect.poll(() => isAtListTop(page, far)).toBe(true);
	// A restart around the far day leaves the meal's old day undrawn.
	await expect(listDay(page, tomorrow)).toHaveCount(0);

	await page.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDateLabel(tomorrow)}`, {
			exact: true,
		}),
	).toBeVisible();
	await expect(mealCard(page, tomorrow)).toBeFocused();
	await expect.poll(() => isAtListTop(page, tomorrow)).toBe(true);
});

test('Move to… a day the list draws far below its top only moves focus to the meal there', async ({
	context,
	page,
}) => {
	const tomorrow = DateTime.now().plus({ days: 1 }) as DateTime<true>;
	// The list draws 41 days past today when it opens on today.
	const drawnFar = DateTime.now().plus({ days: 40 });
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
