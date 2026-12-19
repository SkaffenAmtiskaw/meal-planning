import { DateTime } from 'luxon';

import { expect, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { monthCellName } from './_helpers/calendarLabels';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEALS = [
	"Baucis' Brunch",
	"Philemon's Lunch",
	"Hestia's Hearth Dinner",
	"Ganymede's Dessert",
];

const cases = [
	{
		hidden: 2,
		meals: MEALS,
		says: '2 more meals',
		day: 'today',
		daysAhead: 0,
		headingEnd: ', current date',
	},
	{
		hidden: 1,
		meals: MEALS.slice(0, 3),
		says: '1 more meal',
		day: 'tomorrow',
		daysAhead: 1,
		headingEnd: '',
	},
];

for (const { hidden, meals, says, day, daysAhead, headingEnd } of cases) {
	test(`a screen reader hears how many meals a month day hides, and on which day, with ${hidden} hidden ${day}, then the day's heading once the list opens`, {
		tag: '@desktop-only',
	}, async ({ context, page }) => {
		const date = DateTime.now().plus({ days: daysAhead }) as DateTime<true>;
		await openPlannerCalendar(page, context, {
			calendar: [mealsOnDay(date, meals)],
		});
		const cell = page.getByRole('gridcell', {
			name: monthCellName(date, meals.length),
		});
		await cell.getByRole('button', { name: meals[1] }).focus();
		const screenReader = await startScreenReader(page);

		await page.keyboard.press('ArrowDown');

		await expect
			.poll(() => screenReader.spokenPhrases())
			.toEqual([
				`button, ${says} on ${date.toFormat('MMMM d', { locale: 'en-US' })}`,
			]);

		await screenReader.clearSpokenPhrases();
		await page.keyboard.press('Enter');

		await expect
			.poll(() => screenReader.spokenPhrases())
			.toEqual([`${listDayHeadingPhrase(date)}${headingEnd}`]);
	});
}
