import { DateTime } from 'luxon';

import { FOCUS_MARKERS } from '@/app/[planner]/calendar/_components/_utils/focusMarkers';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { dayFullName, shortDateLabel } from './_helpers/calendarLabels';
import {
	moreButton,
	openPhoneDuplicate,
	phoneMoreMenu,
} from './_helpers/listMoreMenu';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { fillMealForm } from './_helpers/mealForm';
import { mealsOnDay } from './_helpers/mealsOnDay';

const MEAL = 'Dinner - Meatless';
const RENAMED = 'Taco Night';

// The phone month view opens with today selected, so these specs plan today's meals and never tap a day.
const today = () => DateTime.now() as DateTime<true>;

// The agenda's heading, which names the day on show. It's the only element on the page marked with that day.
const agendaHeading = (page: Page, date: DateTime) =>
	page.locator(`[${FOCUS_MARKERS.day}="${date.toISODate()}"]`);

// What a screen reader hears when focus lands on the heading of today's agenda.
const headingPhrase = (date: DateTime) =>
	`heading, Today · ${dayFullName(date)}, level 2`;

/**
 * The meal card focus is on. A meal card has no role or name, so a screen
 * reader hears nothing when focus lands on one, and the spec finds the card by
 * its focus marker instead.
 */
const focusedCard = (page: Page) =>
	page.locator(`[${FOCUS_MARKERS.mealCard}]:focus`);

/**
 * What's heard after a pick, without Move to… itself. The picker hands focus
 * back to Move to… while the move saves, and whether the reader reads it
 * before focus moves on depends on timing.
 */
const afterMoveTo = (phrases: string[]) =>
	phrases.filter((phrase) => !phrase.startsWith(`button, Move to…, ${MEAL}`));

test('a screen reader hears a move from an agenda card confirmed, with focus on the agenda’s heading, then the Undo, with focus on the card', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const later = day.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, ['Lunch', MEAL])],
	});
	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, day, later)).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases()))
		// The reader runs the bar's message and its button together.
		.toEqual([
			headingPhrase(day),
			`polite: Moved to ${shortDateLabel(later)}Undo`,
		]);
	await expect(agendaHeading(page, day)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Moved back to ${shortDateLabel(day)}`]);
	await expect(focusedCard(page)).toContainText(MEAL);
});

test('a screen reader hears "Changes saved." once an agenda card’s edit sheet saves, with focus on the card’s Edit', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), ['Lunch', MEAL])],
	});
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await fillMealForm(page, { name: RENAMED }, 'Edit Meal');
	await page.getByRole('button', { name: 'Save changes' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`button, Edit ${RENAMED}`, 'polite: Changes saved.']);
	await expect(
		page.getByRole('button', { name: `Edit ${RENAMED}` }),
	).toBeFocused();
});

test('an agenda card’s edit that gives the meal a new date puts focus on the agenda’s heading', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const later = day.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, ['Lunch', MEAL])],
	});
	await page.getByRole('button', { name: `Edit ${MEAL}` }).click();
	await fillMealForm(page, { date: later.toISODate() }, 'Edit Meal');
	await page.getByRole('button', { name: 'Save changes' }).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([headingPhrase(day), 'polite: Changes saved.']);
	await expect(agendaHeading(page, day)).toBeFocused();
});

test('a screen reader hears a move up from an agenda card, with focus on the moved card’s ⋯', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), ['Lunch', MEAL])],
	});
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: /^Move up/ })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup dialog`,
			`polite: Moved ${MEAL} before Lunch`,
		]);
	await expect(moreButton(page, MEAL)).toBeFocused();
});

test('a screen reader hears a copy from an agenda card confirmed, with focus back on ⋯', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const nextDay = day.plus({ days: 1 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, ['Lunch', MEAL])],
	});
	const sheet = await openPhoneDuplicate(page, MEAL);
	await sheet
		.getByRole('button', { name: `Tomorrow, ${shortDateLabel(nextDay)}` })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`button, More actions for ${MEAL}, not expanded, has popup dialog`,
			`polite: Copied to ${shortDateLabel(nextDay)}`,
		]);
	await expect(moreButton(page, MEAL)).toBeFocused();
});

test('a screen reader hears a delete of the day’s only meal from an agenda card confirmed, with focus on the agenda’s heading, then the Undo, with focus on the card', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, [MEAL])],
	});
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: 'Delete meal' })
		.focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([headingPhrase(day), `polite: Deleted ${MEAL}Undo`]);
	await expect(agendaHeading(page, day)).toBeFocused();
	await expect(
		page.getByText('Nothing planned yet', { exact: true }),
	).toBeVisible();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(focusedCard(page)).toContainText(MEAL);
});
