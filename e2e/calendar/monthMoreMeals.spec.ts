import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { isAtListTop } from './_helpers/isAtListTop';
import { listDay } from './_helpers/listDay';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEALS = [
	"Baucis' Brunch",
	"Philemon's Lunch",
	"Hestia's Hearth Dinner",
	"Ganymede's Dessert",
];

const dayCell = (page: Page, date: DateTime) =>
	page.getByRole('gridcell', { name: monthCellName(date, MEALS.length) });

const expectListOpenAt = async (page: Page, date: DateTime) => {
	await expect(
		page.getByRole('radio', { name: 'List', exact: true }),
	).toBeChecked();
	await expect(
		listDay(page, date).getByText(MEALS[3], { exact: true }),
	).toBeVisible();
	expect(await isAtListTop(page, date)).toBe(true);
};

test("the arrow keys reach a month day's “+N more” after its cards, and Enter on it opens the list at that day", {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const today = DateTime.now() as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today, MEALS)],
	});
	const cell = dayCell(page, today);
	const more = cell.getByRole('button', { name: /^2 more meals on / });

	await cell.focus();
	await page.keyboard.press('Enter');
	await expect(cell.getByRole('button', { name: MEALS[0] })).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(cell.getByRole('button', { name: MEALS[1] })).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(more).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await expect(cell.getByRole('button', { name: MEALS[1] })).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(more).toBeFocused();

	await page.keyboard.press('Enter');

	await expectListOpenAt(page, today);
});

test('“+N more” on a gray day of the next month opens the list at that day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	// The grid always draws 42 days, so the 1st of next month is always one of its gray days.
	const grayDay = DateTime.now()
		.startOf('month')
		.plus({ months: 1 }) as DateTime<true>;
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(grayDay, MEALS)],
	});

	await dayCell(page, grayDay)
		.getByRole('button', { name: /^2 more meals on / })
		.click();

	await expectListOpenAt(page, grayDay);
});
