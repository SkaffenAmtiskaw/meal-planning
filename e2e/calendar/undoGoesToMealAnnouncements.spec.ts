import { expect, type Page, startScreenReader, test } from '../_fixtures';
import {
	monthAwayFromFailedUndo,
	phoneMonthAwayFromFailedUndo,
} from './_helpers/awayFromFailedUndo';
import { dayFullName } from './_helpers/calendarLabels';
import { letSavesWork, tryAgain } from './_helpers/failedDeleteUndo';

// Presses Try again from the keyboard, with saves working again, and returns a screen reader that hears everything from then on.
const undoWithScreenReader = async (page: Page) => {
	await letSavesWork(page);
	await tryAgain(page).focus();
	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');
	return screenReader;
};

test('a screen reader hears the restored meal, then the Undo confirmed, when Undo takes the month grid back to it', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const { meal } = await monthAwayFromFailedUndo(page, context);

	const screenReader = await undoWithScreenReader(page);

	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, ${meal}`, `polite: Restored ${meal}`]);
});

test('a screen reader hears the meal’s day and the Undo confirmed when Undo takes the phone month view back to it', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const { meal, mealDay } = await phoneMonthAwayFromFailedUndo(page, context);

	const screenReader = await undoWithScreenReader(page);

	// Both are read out as updates to the page, and either order makes sense.
	await expect
		.poll(async () => (await screenReader.spokenPhrases()).toSorted())
		.toEqual(
			[
				`polite: ${dayFullName(mealDay)}`,
				`polite: Restored ${meal}`,
			].toSorted(),
		);
});
