import { DateTime } from 'luxon';

import { expect, type Page, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { gutterAddButton } from './_helpers/gutterAddButton';
import { isAtListTop } from './_helpers/isAtListTop';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';
import { listEditButton } from './_helpers/listEditButton';
import { mealOn } from './_helpers/mealOn';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEALS = [
	"Baucis' Brunch",
	"Philemon's Lunch",
	"Hestia's Hearth Dinner",
	"Ganymede's Dessert",
];

const dayCell = (page: Page, date: DateTime) =>
	page.getByRole('gridcell', { name: monthCellName(date, MEALS.length) });

const moreButton = (page: Page, date: DateTime) =>
	dayCell(page, date).getByRole('button', { name: /^2 more meals on / });

const expectListOpenAt = async (page: Page, date: DateTime) => {
	await expect(listDayHeading(page, date)).toBeFocused();
	// Checked once, as soon as focus lands, so a smooth scroll still on its way fails.
	expect(await isAtListTop(page, date)).toBe(true);
	await expect(
		page.getByRole('radio', { name: 'List', exact: true }),
	).toBeChecked();
	await expect(
		listDay(page, date).getByText(MEALS[3], { exact: true }),
	).toBeVisible();
};

test("the arrow keys reach a month day's “+N more” after its cards, and Enter on it opens the list at that day, with Tab going on from the day's heading to its + and first meal", {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const today = DateTime.now() as DateTime<true>;
	await openPlannerCalendar(page, context, {
		accessLevel: 'owner',
		calendar: [mealsOnDay(today, MEALS)],
	});
	const cell = dayCell(page, today);
	const more = moreButton(page, today);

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
	await page.keyboard.press('Tab');
	await expect(gutterAddButton(page, today)).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(listEditButton(page, today, MEALS[0])).toBeFocused();
});

test('“+N more” takes a read-only member to the day’s heading, and Tab goes straight to its first meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const today = DateTime.now() as DateTime<true>;
	const dish = 'Pomegranate Salad';
	// A read-only member's card has no buttons, so a linked dish gives Tab somewhere to land.
	const [linkedDay] = mealOn(today, MEALS[0], [
		{ name: dish, source: { url: 'https://example.com/pomegranate-salad' } },
	]);
	const { meals: otherMeals } = mealsOnDay(today, MEALS.slice(1));
	await openPlannerCalendar(page, context, {
		accessLevel: 'read',
		calendar: [{ ...linkedDay, meals: [...linkedDay.meals, ...otherMeals] }],
	});

	await moreButton(page, today).click();

	await expectListOpenAt(page, today);
	await page.keyboard.press('Tab');
	await expect(
		listDay(page, today).getByRole('link', { name: dish }),
	).toBeFocused();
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

	await moreButton(page, grayDay).click();

	await expectListOpenAt(page, grayDay);
});
