import { expect, test } from '../_fixtures';
import {
	listAwayFromFailedUndo,
	monthAwayFromFailedUndo,
	phoneMonthAwayFromFailedUndo,
} from './_helpers/awayFromFailedUndo';
import { monthLabel } from './_helpers/calendarLabels';
import { barClose } from './_helpers/failedDeleteUndo';
import { listDay } from './_helpers/listDay';
import { listDayHeading } from './_helpers/listDayHeading';

test('× on a bar about a day scrolled out of the list leaves the list where it is, with focus on the day at its top', async ({
	context,
	page,
}) => {
	const { shownDay: topDay } = await listAwayFromFailedUndo(page, context);
	const before = await listDay(page, topDay).boundingBox();

	await barClose(page).click();

	await expect(barClose(page)).toBeHidden();
	await expect(listDayHeading(page, topDay)).toBeFocused();
	expect(await listDay(page, topDay).boundingBox()).toEqual(before);
});

test('× on a bar about a day in another month leaves the month grid where it is, with focus on the selected day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const { shownDay: selected } = await monthAwayFromFailedUndo(page, context);

	await barClose(page).click();

	await expect(barClose(page)).toBeHidden();
	const focused = page.getByRole('grid').locator(':focus');
	await expect(focused).toHaveRole('gridcell');
	await expect(focused).toHaveAccessibleName(`${selected.day}`);
	await expect(
		page.getByText(monthLabel(selected), { exact: true }),
	).toBeVisible();
});

test('× on a bar about another day of the phone’s month keeps the tapped day, with focus on its heading', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const { shownDay: tapped } = await phoneMonthAwayFromFailedUndo(
		page,
		context,
	);

	await barClose(page).click();

	await expect(barClose(page)).toBeHidden();
	// The agenda has one heading, so finding the tapped day's also shows that the day didn't change.
	await expect(listDayHeading(page, tapped)).toBeFocused();
});
