import { DateTime } from 'luxon';

import { monthCellName, monthLabel } from './calendarLabels';
import { deleteFromCard, failDeleteUndo } from './failedDeleteUndo';
import { listDay } from './listDay';
import { openMealAction } from './mealModal';
import { mealOn } from './mealOn';
import { openList } from './openList';

import { type BrowserContext, expect, type Page } from '../../_fixtures';
import { openPlannerCalendar } from '../../_helpers/openPlannerCalendar';

const DELETED = "Icarus' Sunrise Omelette";
const OTHER = "Ariadne's Threaded Noodles";

/**
 * Each of these leaves a red bar about a deleted meal's day, moves the
 * calendar until that day is off screen, and returns the day the calendar is
 * on then, where × should put focus.
 */

// In the desktop or phone list, with the returned day scrolled to its top.
export const listAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	// The first of a month, so the header's month changes once the list has settled on it.
	const later = tomorrow.plus({ months: 1 }).startOf('month');
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, DELETED),
	});
	await openList(page);
	await deleteFromCard(page, DELETED);
	await failDeleteUndo(page, DELETED);
	// Scrolls again if the list hadn't yet drawn enough days below this one to bring it to the top.
	await expect(async () => {
		await listDay(page, later).evaluate((day) =>
			day.scrollIntoView({ block: 'start', behavior: 'instant' }),
		);
		await expect(
			page.getByText(monthLabel(later), { exact: true }),
		).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(listDay(page, tomorrow)).not.toBeInViewport();
	return later;
};

// In the desktop month grid, two months on.
export const monthAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const today = DateTime.now();
	const tomorrow = today.plus({ days: 1 });
	// Next moves the selected day a month at a time, so a 31st can land on an earlier day than two months at once would.
	const later = today.plus({ months: 1 }).plus({ months: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, DELETED),
	});
	const editMeal = await openMealAction(page, tomorrow, DELETED, 'Edit meal');
	await editMeal.click();
	await page.getByRole('button', { name: 'Delete meal' }).click();
	await failDeleteUndo(page, DELETED);
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(
		page.getByText(monthLabel(later), { exact: true }),
	).toBeVisible();
	return later;
};

// In the phone month view, with another day of the same month tapped, so the deleted meal's day still shows as a cell.
export const phoneMonthAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const today = DateTime.now();
	// Today's heading starts with "Today", so neither day is today.
	const [mealDay, otherDay] = [10, 20].map((day) =>
		today.set({ day: day === today.day ? day + 1 : day }),
	) as [DateTime<true>, DateTime<true>];
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(mealDay, DELETED), ...mealOn(otherDay, OTHER)],
	});
	await page.getByRole('button', { name: monthCellName(mealDay, 1) }).click();
	await deleteFromCard(page, DELETED);
	await failDeleteUndo(page, DELETED);
	await page.getByRole('button', { name: monthCellName(otherDay, 1) }).click();
	await expect(page.getByText(OTHER)).toBeVisible();
	return otherDay;
};
