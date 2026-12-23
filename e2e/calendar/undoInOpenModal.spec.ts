import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { deleteFromCard } from './_helpers/failedDeleteUndo';
import { listDay } from './_helpers/listDay';
import { fillMealForm } from './_helpers/mealForm';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const DELETED = "Icarus' Sunrise Omelette";
const TYPED = "Ariadne's Threaded Noodles";

test('Undo with Add Meal open keeps the form and what was typed, with focus on Date, and leaves the list where it is', async ({
	context,
	page,
}) => {
	const today = DateTime.now();
	// Far enough down the list to be off screen while today is at the top.
	const mealDay = today.plus({ days: 10 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(mealDay, DELETED),
	});
	await openList(page);
	await deleteFromCard(page, DELETED);
	await expect(
		page.getByText(`Deleted ${DELETED}`, { exact: true }),
	).toBeVisible();
	await listDay(page, today).evaluate((day) =>
		day.scrollIntoView({ block: 'start', behavior: 'instant' }),
	);
	await expect(listDay(page, mealDay)).not.toBeInViewport();

	// Found by its text, because the phone's button is named for its day, as each day's own add button is.
	await page.getByText('Add Meal', { exact: true }).click();
	await fillMealForm(page, { name: TYPED });
	const before = await listDay(page, today).boundingBox();
	const form = page.getByRole('dialog', { name: 'Add Meal' });
	await form.getByRole('button', { name: 'Undo' }).click();

	await expect(
		form.getByText(`Restored ${DELETED}`, { exact: true }),
	).toBeVisible();
	await expect(form.getByRole('button', { name: 'Date' })).toBeFocused();
	await expect(form.getByRole('textbox', { name: 'Meal name' })).toHaveValue(
		TYPED,
	);
	await expect(listDay(page, mealDay)).toContainText(DELETED);
	expect(await listDay(page, today).boundingBox()).toEqual(before);
});
