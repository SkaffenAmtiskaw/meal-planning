import { expect, test } from '../_fixtures';
import {
	monthAwayFromFailedUndo,
	phoneMonthAwayFromFailedUndo,
	weekAwayFromFailedMoveUndo,
} from './_helpers/awayFromFailedUndo';
import {
	monthCellName,
	monthLabel,
	weekCellName,
} from './_helpers/calendarLabels';
import { letSavesWork, tryAgain } from './_helpers/failedUndo';
import { listDayHeading } from './_helpers/listDayHeading';

// These press Try again, which runs the same Undo, because the bar with Undo goes after 6 seconds and a slow run could miss it.

test('undoing a delete from another month takes the month grid back to the meal’s month, with focus on the meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const { meal, mealDay } = await monthAwayFromFailedUndo(page, context);
	await letSavesWork(page);

	await tryAgain(page).click();

	await expect(
		page.getByText(monthLabel(mealDay), { exact: true }),
	).toBeVisible();
	await expect(
		page
			.getByRole('gridcell', { name: monthCellName(mealDay, 1) })
			.getByRole('button', { name: meal }),
	).toBeFocused();
});

test('undoing a delete with another day tapped takes the phone month view back to the meal’s day, with focus on the meal', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const { meal, mealDay } = await phoneMonthAwayFromFailedUndo(page, context);
	await letSavesWork(page);

	await tryAgain(page).tap();

	await expect(listDayHeading(page, mealDay)).toBeVisible();
	await expect(
		page.getByTestId('meal-card').filter({ hasText: meal }),
	).toBeFocused();
});

test('undoing a move after switching to the week view takes that view to the meal’s old week, with focus on the meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const { meal, mealDay } = await weekAwayFromFailedMoveUndo(page, context);
	await letSavesWork(page);

	await tryAgain(page).click();

	// Only the week view names its days this way, so finding the day also shows that the view didn't change.
	await expect(
		page
			.getByRole('gridcell', { name: weekCellName(mealDay, 1) })
			.getByRole('button', { name: meal }),
	).toBeFocused();
});
