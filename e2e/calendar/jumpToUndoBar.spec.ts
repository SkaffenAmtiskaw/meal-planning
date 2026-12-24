import { DateTime } from 'luxon';

import { expect, type Locator, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';
import { listEditButton } from './_helpers/listEditButton';
import { moreButton } from './_helpers/listMoreMenu';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const DELETED = "Icarus' Sunrise Omelette";
const LATER = "Ariadne's Threaded Noodles";

// More than the controls between two days a few days apart.
const MOST_TABS = 30;

// Tabs on from where focus is until it reaches the control.
const tabTo = async (page: Page, control: Locator) => {
	const isFocused = () =>
		control.evaluate((element) => element === document.activeElement);
	for (let tabs = 0; tabs < MOST_TABS && !(await isFocused()); tabs++) {
		await page.keyboard.press('Tab');
	}
	await expect(control).toBeFocused();
};

test('F6 goes from a later day in the list to Undo and back, and Undo brings the meal back', async ({
	context,
	page,
}) => {
	const mealDay = DateTime.now().plus({ days: 1 });
	const laterDay = mealDay.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(mealDay, DELETED), ...mealOn(laterDay, LATER)],
	});
	await openList(page);
	await moreButton(page, DELETED).press('Enter');
	await page
		.getByRole('menuitem', { name: 'Delete meal' })
		.or(page.getByRole('button', { name: 'Delete meal' }))
		.press('Enter');
	await expect(listDayHeading(page, mealDay)).toBeFocused();
	const editLater = listEditButton(page, laterDay, LATER);
	await tabTo(page, editLater);
	const undo = page.getByRole('button', { name: 'Undo' });

	await page.keyboard.press('F6');
	await expect(undo).toBeFocused();
	await page.keyboard.press('F6');
	await expect(editLater).toBeFocused();

	await page.keyboard.press('F6');
	await expect(undo).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(listDay(page, mealDay)).toContainText(DELETED);
});

test('F6 goes to Undo in an open modal, and back to the same field', async ({
	context,
	page,
}) => {
	await openPlannerCalendar(page, context, {
		calendar: mealOn(DateTime.now().plus({ days: 1 }), DELETED),
	});
	await openList(page);
	await deleteFromCard(page, DELETED);
	await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
	// Found by its text, because the phone's button is named for its day, as each day's own add button is.
	await page.getByText('Add Meal', { exact: true }).click();
	const form = page.getByRole('dialog', { name: 'Add Meal' });
	const mealName = form.getByRole('textbox', { name: 'Meal name' });
	await mealName.focus();

	await page.keyboard.press('F6');
	await expect(form.getByRole('button', { name: 'Undo' })).toBeFocused();
	await page.keyboard.press('F6');

	await expect(mealName).toBeFocused();
});
