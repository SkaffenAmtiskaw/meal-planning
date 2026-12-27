import { DateTime } from 'luxon';

import { expect, type Page, startScreenReader, test } from '../_fixtures';
import { openPlannerCalendar } from '../_helpers/openPlannerCalendar';
import { afterMoveTo } from './_helpers/afterMoveTo';
import { dayFullName, shortDateLabel } from './_helpers/calendarLabels';
import { holdSave } from './_helpers/holdSave';
import {
	moreButton,
	openPhoneDuplicate,
	phoneMoreMenu,
} from './_helpers/listMoreMenu';
import { movePickerDay, moveToButton } from './_helpers/listMoveTo';
import { fillMealForm } from './_helpers/mealForm';
import { mealsOnDay } from './_helpers/mealsOnDay';
import { moreButtonPhrase } from './_helpers/moreButtonPhrase';
import { undoBarPhrase } from './_helpers/undoBarPhrase';

const MEAL = 'Dinner - Meatless';
const RENAMED = 'Taco Night';

// The phone month view opens with today selected, so these specs plan today's meals and never tap a day.
const today = () => DateTime.now() as DateTime<true>;

// The heading of today's agenda, which names the day on show.
const agendaHeading = (page: Page, date: DateTime) =>
	page.getByRole('heading', {
		level: 2,
		name: `Today · ${dayFullName(date)}`,
	});

// What a screen reader hears when focus lands on the heading of today's agenda.
const headingPhrase = (date: DateTime) =>
	`heading, Today · ${dayFullName(date)}, level 2`;

/**
 * The meal's card on the agenda. A meal card has no role or name, so a screen
 * reader hears nothing when focus lands on one, and the spec finds the card by
 * its test id and checks focus on it instead.
 */
const mealCard = (page: Page) =>
	page.getByTestId('meal-card').filter({ hasText: MEAL });

test('a screen reader hears a move from an agenda card confirmed, then the Undo, each with the day the agenda goes to and focus on the card', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	const day = today();
	const later = day.plus({ days: 2 });
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(day, ['Lunch', MEAL])],
	});
	await moveToButton(page, MEAL).click();
	await (await movePickerDay(page, later)).focus();
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(async () => afterMoveTo(await screenReader.spokenPhrases(), MEAL))
		.toEqual([
			`polite: ${dayFullName(later)}`,
			undoBarPhrase(`Moved to ${shortDateLabel(later)}`),
		]);
	await expect(mealCard(page)).toBeFocused();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			`polite: Today · ${dayFullName(day)}`,
			`polite: Moved back to ${shortDateLabel(day)}`,
		]);
	await expect(mealCard(page)).toBeFocused();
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

test('a screen reader hears the day the agenda goes to when an agenda card’s edit gives the meal a new date, with focus on the card’s Edit there', {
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
		.toEqual([
			`button, Edit ${MEAL}`,
			`polite: ${dayFullName(later)}`,
			'polite: Changes saved.',
		]);
	await expect(
		page.getByRole('button', { name: `Edit ${MEAL}` }),
	).toBeFocused();
});

test('a screen reader hears a move up from an agenda card, with focus on the card’s ⋯ while it saves and after', {
	tag: '@phone-only',
}, async ({ context, page }) => {
	await openPlannerCalendar(page, context, {
		calendar: [mealsOnDay(today(), ['Lunch', MEAL])],
	});
	await moreButton(page, MEAL).click();
	await phoneMoreMenu(page, MEAL)
		.getByRole('button', { name: /^Move up/ })
		.focus();
	const letSaveThrough = await holdSave(page);
	const screenReader = await startScreenReader(page);
	const busyMoreButton = moreButtonPhrase(MEAL, 'dialog', { disabled: true });

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([busyMoreButton]);
	letSaveThrough();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([busyMoreButton, `polite: Moved ${MEAL} before Lunch`]);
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
			moreButtonPhrase(MEAL, 'dialog'),
			`polite: Copied to ${shortDateLabel(nextDay)}`,
		]);
	await expect(moreButton(page, MEAL)).toBeFocused();
});

test('a screen reader hears a delete of the day’s only meal from an agenda card with ⋯ while it saves, then confirmed with focus on the agenda’s heading, then the Undo, with focus on the card', {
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
	const letSaveThrough = await holdSave(page);
	const screenReader = await startScreenReader(page);

	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([moreButtonPhrase(MEAL, 'dialog')]);
	letSaveThrough();
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([
			moreButtonPhrase(MEAL, 'dialog'),
			headingPhrase(day),
			undoBarPhrase(`Deleted ${MEAL}`),
		]);
	await expect(agendaHeading(page, day)).toBeFocused();
	await expect(agendaHeading(page, day)).toHaveCSS('outline-style', 'none');
	await expect(
		page.getByText('Nothing planned yet', { exact: true }),
	).toBeVisible();

	await page.getByRole('button', { name: 'Undo' }).focus();
	await screenReader.clearSpokenPhrases();
	await page.keyboard.press('Enter');
	await expect
		.poll(() => screenReader.spokenPhrases())
		.toEqual([`polite: Restored ${MEAL}`]);
	await expect(mealCard(page)).toBeFocused();
});
