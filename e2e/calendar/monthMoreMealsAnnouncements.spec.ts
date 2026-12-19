import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEALS = [
	"Baucis' Brunch",
	"Philemon's Lunch",
	"Hestia's Hearth Dinner",
	"Ganymede's Dessert",
];

const cases = [
	{ hidden: 2, meals: MEALS, says: '2 more meals' },
	{ hidden: 1, meals: MEALS.slice(0, 3), says: '1 more meal' },
];

for (const { hidden, meals, says } of cases) {
	test(`a screen reader hears how many meals a month day hides, and on which day, with ${hidden} hidden`, {
		tag: '@desktop-only',
	}, async ({ context, page }) => {
		const today = DateTime.now() as DateTime<true>;
		await openPlannerCalendar(page, context, {
			calendar: [mealsOnDay(today, meals)],
		});
		const cell = page.getByRole('gridcell', {
			name: monthCellName(today, meals.length),
		});
		await cell.getByRole('button', { name: meals[1] }).focus();
		const screenReader = await startScreenReader(page);

		await page.keyboard.press('ArrowDown');

		await expect
			.poll(() => screenReader.spokenPhrases())
			.toEqual([
				`button, ${says} on ${today.toFormat('MMMM d', { locale: 'en-US' })}`,
			]);
	});
}
