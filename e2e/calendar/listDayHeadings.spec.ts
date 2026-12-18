import { DateTime } from 'luxon';

import { newId } from '#factories/id';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';
import { listEditButton } from './_helpers/listEditButton';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';

const MEAL = "Persephone's Spring Supper";

// The + has no accessible name, so it's found as the day's first button.
const gutterAddButton = (page: Page, date: DateTime) =>
	listDay(page, date).getByRole('button').first();

for (const accessLevel of ['owner', 'read'] as const) {
	test(`with ${accessLevel} access, each list day is a heading read with its full date, and today's is read as the current date`, async ({
		context,
		page,
	}) => {
		const today = DateTime.now();
		const tomorrow = today.plus({ days: 1 });
		await openPlannerCalendar(page, context, { accessLevel });
		await openList(page);

		for (let days = 0; days < 7; days++) {
			await expect(listDayHeading(page, today.plus({ days }))).toHaveCount(1);
		}

		const screenReader = await startScreenReader(page);
		await listDayHeading(page, today).focus();
		await listDayHeading(page, tomorrow).focus();
		await expect
			.poll(() => screenReader.spokenPhrases())
			.toEqual([
				`${listDayHeadingPhrase(today)}, current date`,
				listDayHeadingPhrase(tomorrow),
			]);
	});
}

test('a desktop list day’s + stays hidden while its heading has focus, and shows on Tab, on focus in its meals and on hover', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const dayAfter = tomorrow.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const addButton = gutterAddButton(page, tomorrow);

	await listDayHeading(page, tomorrow).focus();
	await expect(addButton).toHaveCSS('opacity', '0');

	await page.keyboard.press('Tab');
	await expect(addButton).toBeFocused();
	await expect(addButton).toHaveCSS('opacity', '1');

	await page.keyboard.press('Tab');
	await expect(listEditButton(page, tomorrow, MEAL)).toBeFocused();
	await expect(addButton).toHaveCSS('opacity', '1');

	const otherAddButton = gutterAddButton(page, dayAfter);
	await expect(otherAddButton).toHaveCSS('opacity', '0');
	await listDay(page, dayAfter).hover();
	await expect(otherAddButton).toHaveCSS('opacity', '1');
});

test('a read-only member Tabs from a desktop list day’s heading straight to its first meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const dish = 'Pomegranate Salad';
	const [day] = mealOn(tomorrow, MEAL);
	await openPlannerCalendar(page, context, {
		accessLevel: 'read',
		calendar: [
			{
				...day,
				meals: [
					{
						...day.meals[0],
						// A read-only member's card has no buttons, so a linked dish gives Tab somewhere to land.
						dishes: [
							{
								_id: newId(),
								name: dish,
								source: { url: 'https://example.com/pomegranate-salad' },
							},
						],
					},
				],
			},
		],
	});
	await openList(page);

	await listDayHeading(page, tomorrow).focus();
	await page.keyboard.press('Tab');
	await expect(
		listDay(page, tomorrow).getByRole('link', { name: dish }),
	).toBeFocused();
});
