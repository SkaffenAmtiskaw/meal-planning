import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { openMealAction } from './_helpers/mealModal';
import { mealOn } from './_helpers/mealOn';

const MEAL = 'Baba Yaga Borscht';

test('a screen reader hears the delete confirmed from the page once the modal closes, with focus on the meal’s day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();
	const deleteMeal = page.getByRole('button', { name: 'Delete meal' });
	await deleteMeal.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			// The reader runs the bar's message and its buttons together.
			`polite: Deleted ${MEAL}UndoClose`,
			// A day cell with no meals is named by its number alone, and tomorrow is never today.
			`gridcell, ${tomorrow.day}`,
		]);
	const focused = page.locator(':focus');
	await expect(focused).toHaveRole('gridcell');
	await expect(focused).toHaveAccessibleName(`${tomorrow.day}`);
	await expect(
		page.getByRole('gridcell', { name: monthCellName(tomorrow, 1) }),
	).toBeHidden();
});

test('a screen reader hears the Undo of a delete confirmed, with focus on the restored meal’s card', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	const editMeal = await openMealAction(page, tomorrow, MEAL, 'Edit meal');
	await editMeal.click();
	await page.getByRole('button', { name: 'Delete meal' }).click();
	// Once the form has closed, the delete moves focus to the meal's day. Going to Undo before then could lose focus to that move.
	const focused = page.locator(':focus');
	await expect(focused).toHaveRole('gridcell');
	await expect(focused).toHaveAccessibleName(`${tomorrow.day}`);
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Undo' })).toBeFocused();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, ${MEAL}`, `polite: Restored ${MEAL}`]);
	await expect(
		page
			.getByRole('gridcell', { name: monthCellName(tomorrow, 1) })
			.locator(':focus'),
	).toHaveText(MEAL);
});
