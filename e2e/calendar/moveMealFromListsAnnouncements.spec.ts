import { DateTime } from 'luxon';

import { FOCUS_MARKERS } from '@/app/[planner]/calendar/_components/_utils/focusMarkers';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName, shortDateLabel } from './_helpers/calendarLabels';
import { listDay } from './_helpers/listDay';
import { mealOn } from './_helpers/mealOn';
import { openList } from './_helpers/openList';
import { pickerDay } from './_helpers/pickerDay';

const MEAL = 'Baba Yaga Borscht';

const moveTo = (page: Page) =>
	page.getByRole('button', { name: `Move to…, ${MEAL}` });

const movePicker = (page: Page) =>
	page.getByRole('dialog', { name: /^Move to/ });

/**
 * What's heard after a pick, without Move to… itself. The picker hands focus
 * back to Move to… while the move saves, and whether the reader reads it
 * before focus moves on to the card depends on timing.
 */
const afterMoveTo = (phrases: string[]) =>
	phrases.filter((phrase) => !phrase.startsWith(`button, Move to…, ${MEAL}`));

/**
 * The element focus is on inside a list day. A meal card has no role or name,
 * so a screen reader hears nothing when focus lands on one, and the spec
 * finds the card by its focus marker instead.
 */
const focusedCard = (page: Page, date: DateTime) =>
	listDay(page, date).locator(`[${FOCUS_MARKERS.mealCard}]:focus`);

test('a screen reader hears Move to… on a desktop list card by its visible text, then the meal', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	const screenReader = await startScreenReader(page);

	await moveTo(page).focus();

	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, Move to…, ${MEAL}, not expanded, has popup dialog`]);
});

test('a screen reader hears a move from a desktop list card confirmed, with focus on the card under its new day, then the Undo, with focus on its card on its old day', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	const later = tomorrow.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moveTo(page).click();
	const day = pickerDay(movePicker(page), later);
	await day.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases()))
		// The reader runs the bar's message and its button together.
		.toEqual([`polite: Moved to ${shortDateLabel(later)}Undo`]);
	await expect(focusedCard(page, later)).toContainText(MEAL);

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Moved back to ${shortDateLabel(tomorrow)}`]);
	await expect(focusedCard(page, tomorrow)).toContainText(MEAL);
});

test('a screen reader hears focus land on the meal’s old day after a move past the end of the desktop list', {
	tag: '@desktop-only',
}, async ({ context, page }) => {
	const tomorrow = DateTime.now().plus({ days: 1 });
	// The list ends on the twentieth day after today.
	const pastTheList = DateTime.now().plus({ days: 25 });
	await openPlannerCalendar(page, context, {
		calendar: mealOn(tomorrow, MEAL),
	});
	await openList(page);
	await moveTo(page).click();
	const picker = movePicker(page);
	if (!pastTheList.hasSame(tomorrow, 'month')) {
		await picker.getByRole('button', { name: 'Next month' }).click();
	}
	await pickerDay(picker, pastTheList).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases()))
		.toEqual([
			// The list holds the 14 days before today, today, then 20 days after it, so tomorrow is 16th of 35.
			`listitem, ${dayFullName(tomorrow)}, level 1, position 16, set size 35`,
			`polite: Moved to ${shortDateLabel(pastTheList)}Undo`,
		]);
	await expect(listDay(page, tomorrow)).toBeFocused();
});
