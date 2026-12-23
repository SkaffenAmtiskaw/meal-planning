import { expect, type Page, startScreenReader, test } from '../_fixtures';
import {
	listAwayFromFailedUndo,
	monthAwayFromFailedUndo,
	phoneMonthAwayFromFailedUndo,
} from './_helpers/awayFromFailedUndo';
import { barClose } from './_helpers/failedDeleteUndo';
import { listDayHeadingPhrase } from './_helpers/listDayHeadingPhrase';

// Presses × from the keyboard, and checks everything the screen reader says from then on.
const expectCloseToSay = async (page: Page, phrases: string[]) => {
	await barClose(page).focus();
	const screenReader = await startScreenReader(page);
	await page.keyboard.press('Enter');
	await expect.poll(() => screenReader.spokenPhrases()).toEqual(phrases);
};

test('a screen reader hears the day at the top of the list after × on a bar about a day scrolled out of it', async ({
	context,
	page,
}) => {
	const { shownDay: topDay } = await listAwayFromFailedUndo(page, context);

	await expectCloseToSay(page, [listDayHeadingPhrase(topDay)]);
});

test('a screen reader hears the month grid’s selected day after × on a bar about a day in another month', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const { shownDay: selected } = await monthAwayFromFailedUndo(page, context);

	// A day cell with no meals is named by its number alone.
	await expectCloseToSay(page, [`gridcell, ${selected.day}`]);
});

test('a screen reader hears the tapped day’s heading after × on a bar about another day of the phone’s month', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const { shownDay: tapped } = await phoneMonthAwayFromFailedUndo(
		page,
		context,
	);

	await expectCloseToSay(page, [listDayHeadingPhrase(tapped)]);
});
