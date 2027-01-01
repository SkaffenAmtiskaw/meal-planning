import { DateTime } from 'luxon';

import { expect, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { agendaHeading } from './_helpers/agendaHeading';
import { agendaMealCard, agendaMealCards } from './_helpers/agendaMealCard';
import { shortDateLabel } from './_helpers/calendarLabels';
import { deleteFromCard } from './_helpers/deleteFromCard';
import { moreButton, openPhoneMore } from './_helpers/listMoreMenu';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEAL = 'Dinner - Meatless';
const OTHER = 'Lunch';

// The phone month view opens with today selected, so these specs plan today's meals and never tap a day.
const today = () => DateTime.now() as DateTime<true>;

test('Undo in another meal’s ⋯ sheet puts the meal back and leaves the sheet open, with focus on its first item', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), [OTHER, MEAL])],
	});
	await deleteFromCard(page, MEAL);
	await expect(
		page.getByText(`Deleted ${MEAL}`, { exact: true }),
	).toBeVisible();

	const sheet = await openPhoneMore(page, OTHER);
	await sheet.getByRole('button', { name: 'Undo' }).click();

	await expect(
		sheet.getByText(`Restored ${MEAL}`, { exact: true }),
	).toBeVisible();
	await expect(sheet.getByRole('button', { name: 'Duplicate…' })).toBeFocused();

	await page.keyboard.press('Escape');

	await expect(sheet).toBeHidden();
	await expect(agendaMealCards(page)).toHaveText([
		/Lunch/,
		/Dinner - Meatless/,
	]);
	await expect(moreButton(page, OTHER)).toBeFocused();
});

test('Undo in a moved meal’s own ⋯ sheet closes the sheet and takes the calendar back to the old day, with focus on the meal', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const later = day.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, [MEAL])],
	});
	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, later)).click();
	await expect(
		page.getByText(`Moved to ${shortDateLabel(later)}`, { exact: true }),
	).toBeVisible();
	await expect(agendaHeading(page, day)).toBeHidden();

	const sheet = await openPhoneMore(page, MEAL);
	await sheet.getByRole('button', { name: 'Undo' }).click();

	await expect(
		page.getByText(`Moved back to ${shortDateLabel(day)}`, { exact: true }),
	).toBeVisible();
	await expect(sheet).toBeHidden();
	await expect(agendaHeading(page, day)).toBeVisible();
	await expect(agendaMealCard(page, MEAL)).toBeFocused();
});
