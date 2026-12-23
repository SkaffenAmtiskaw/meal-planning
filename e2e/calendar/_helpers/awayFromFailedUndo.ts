import { DateTime } from 'luxon';

import { getWeekStart } from '@/_utils/weekStart';

import {
	monthCellName,
	monthLabel,
	shortDateLabel,
	weekCellName,
} from './calendarLabels';
import { deleteFromCard } from './deleteFromCard';
import { failUndo } from './failedUndo';
import { listDay } from './listDay';
import { movePickerDay } from './listMoveTo';
import { mealModal, openMealAction } from './mealModal';
import { mealOn } from './mealOn';
import { openList } from './openList';

import { type BrowserContext, expect, type Page } from '../../_fixtures';
import { openPlannerCalendar } from '../../_helpers/openPlannerCalendar';

const MEAL = "Icarus' Sunrise Omelette";
const OTHER = "Ariadne's Threaded Noodles";

const failUndoOfDelete = (page: Page) =>
	failUndo(page, {
		changed: `Deleted ${MEAL}`,
		undoFailed: "Couldn't undo the delete.",
	});

/**
 * Each of these deletes or moves a meal, leaves a red bar about its failed
 * Undo, and moves the calendar until the day Undo puts the meal back on isn't
 * showing. Each returns the meal, that day as `mealDay`, and the day the
 * calendar is on then as `shownDay`.
 */

// In the desktop or phone list, with `shownDay` scrolled to its top.
export const listAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const mealDay = DateTime.now().plus({ days: 1 });
	// The first of a month, so the header's month changes once the list has settled on it.
	const shownDay = mealDay.plus({ months: 1 }).startOf('month');
	await openPlannerCalendar(page, context, { calendar: mealOn(mealDay, MEAL) });
	await openList(page);
	await deleteFromCard(page, MEAL);
	await failUndoOfDelete(page);
	// Scrolls again if the list hadn't yet drawn enough days below this one to bring it to the top.
	await expect(async () => {
		await listDay(page, shownDay).evaluate((day) =>
			day.scrollIntoView({ block: 'start', behavior: 'instant' }),
		);
		await expect(
			page.getByText(monthLabel(shownDay), { exact: true }),
		).toBeVisible({ timeout: 1000 });
	}).toPass();
	await expect(listDay(page, mealDay)).not.toBeInViewport();
	return { meal: MEAL, mealDay, shownDay };
};

// In the desktop month grid, two months on.
export const monthAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const today = DateTime.now();
	const mealDay = today.plus({ days: 1 });
	// Next moves the selected day a month at a time, so a 31st can land on an earlier day than two months at once would.
	const shownDay = today.plus({ months: 1 }).plus({ months: 1 });
	await openPlannerCalendar(page, context, { calendar: mealOn(mealDay, MEAL) });
	const editMeal = await openMealAction(page, mealDay, MEAL, 'Edit meal');
	await editMeal.click();
	await page.getByRole('button', { name: 'Delete meal' }).click();
	await failUndoOfDelete(page);
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(
		page.getByText(monthLabel(shownDay), { exact: true }),
	).toBeVisible();
	return { meal: MEAL, mealDay, shownDay };
};

// In the phone month view, with another day of the same month tapped, so the deleted meal's day still shows as a cell.
export const phoneMonthAwayFromFailedUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const today = DateTime.now();
	// Today's heading starts with "Today", so neither day is today.
	const [mealDay, shownDay] = [10, 20].map((day) =>
		today.set({ day: day === today.day ? day + 1 : day }),
	) as [DateTime<true>, DateTime<true>];
	await openPlannerCalendar(page, context, {
		calendar: [...mealOn(mealDay, MEAL), ...mealOn(shownDay, OTHER)],
	});
	await page.getByRole('button', { name: monthCellName(mealDay, 1) }).click();
	await deleteFromCard(page, MEAL);
	await failUndoOfDelete(page);
	await page.getByRole('button', { name: monthCellName(shownDay, 1) }).click();
	await expect(page.getByText(OTHER)).toBeVisible();
	return { meal: MEAL, mealDay, shownDay };
};

// In the desktop week view, on the week the meal was moved to from the month grid, two weeks on.
export const weekAwayFromFailedMoveUndo = async (
	page: Page,
	context: BrowserContext,
) => {
	const today = DateTime.now();
	// A day beside today in today's week, so the month grid draws it and the week view opens on its week.
	const isWeekStart = getWeekStart(today).hasSame(today, 'day');
	const mealDay = today.plus({ days: isWeekStart ? 1 : -1 });
	const shownDay = today.plus({ weeks: 2 });
	const movedTo = mealDay.plus({ weeks: 2 });
	await openPlannerCalendar(page, context, { calendar: mealOn(mealDay, MEAL) });
	const moveTo = await openMealAction(page, mealDay, MEAL, 'Move to…');
	await moveTo.click();
	await (await movePickerDay(page, movedTo)).click();
	await failUndo(page, {
		changed: `Moved to ${shortDateLabel(movedTo)}`,
		undoFailed: "Couldn't undo the move.",
	});
	await page.keyboard.press('Escape');
	await expect(mealModal(page, MEAL)).toBeHidden();
	await page.getByText('Week', { exact: true }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(
		page.getByRole('gridcell', { name: weekCellName(movedTo, 1) }),
	).toBeVisible();
	return { meal: MEAL, mealDay, shownDay };
};
