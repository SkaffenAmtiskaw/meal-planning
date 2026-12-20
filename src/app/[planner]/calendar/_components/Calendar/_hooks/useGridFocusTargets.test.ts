import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import type { MealFocusTargetKind } from '#calendar/_components/_hooks/useCalendarFocus';
import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import type { MealFocusLookups } from '#calendar/_components/_utils/types';
import { registeredView } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';

import { useGridFocusTargets } from './useGridFocusTargets';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

vi.mock('#calendar/_components/_utils/focusMealOrDay', () => ({
	focusMealOrDay: vi.fn(),
}));

const days = [
	DateTime.local(2025, 9, 1),
	DateTime.local(2025, 9, 2),
	DateTime.local(2025, 9, 3),
];
const selectedDate = DateTime.local(2025, 9, 2);

const request = {
	target: 'card' as MealFocusTargetKind,
	mealId: 'a',
	date: '2025-09-02',
	fallbackDate: '2025-09-01',
};

// A tab stop whose only drawn meal card is meal 'a', on the second day.
const tabStop = () => ({
	moveTo: vi.fn(),
	drawnMealDay: vi.fn((mealId: string) => (mealId === 'a' ? 1 : undefined)),
});

// Sends the grid a request, and gives the lookups it answered with.
const answerWith = (stop: ReturnType<typeof tabStop>): MealFocusLookups => {
	renderHook(() => useGridFocusTargets(stop, days, selectedDate));
	registeredView().focusMeal(request);
	const [lookups, sent] = vi.mocked(focusMealOrDay).mock.lastCall ?? [];
	expect(sent).toBe(request);
	if (!lookups) throw new Error('The grid sent no lookups.');
	return lookups;
};

describe('useGridFocusTargets', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("moves the tab stop to a meal's drawn card, with focus", () => {
		const stop = tabStop();

		expect(answerWith(stop).focusMealTarget('card', 'a')).toBe(true);
		expect(stop.moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 1, itemId: 'a' },
			{ focus: true },
		);
	});

	it("finds nothing for a meal whose card isn't drawn", () => {
		const stop = tabStop();

		expect(answerWith(stop).focusMealTarget('card', 'b')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});

	it.each([
		'editButton',
		'moreButton',
	] as const)("finds nothing for a meal card's %s, since the grids draw only its card", (kind) => {
		const stop = tabStop();

		expect(answerWith(stop).focusMealTarget(kind, 'a')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});

	it('moves the tab stop to a day on screen, with focus', () => {
		const stop = tabStop();

		expect(answerWith(stop).focusDay('2025-09-03')).toBe(true);
		expect(stop.moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 2 },
			{ focus: true },
		);
	});

	it("finds nothing for a day that isn't on screen", () => {
		const stop = tabStop();

		expect(answerWith(stop).focusDay('2025-10-01')).toBe(false);
		expect(stop.moveTo).not.toHaveBeenCalled();
	});

	it('answers a request for a day by moving the tab stop to it, with focus', () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days, selectedDate));

		registeredView().focusDay('2025-09-03');

		expect(stop.moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 2 },
			{ focus: true },
		);
	});

	it.each([
		['draws', '2025-09-03', true],
		["doesn't draw", '2025-10-01', false],
	])('counts a day it %s as on screen: %s, %s', (_case, date, onScreen) => {
		renderHook(() => useGridFocusTargets(tabStop(), days, selectedDate));

		expect(registeredView().isDayOnScreen(date)).toBe(onScreen);
	});

	it('moves the tab stop to the selected day, with focus and without scrolling', () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days, selectedDate));

		registeredView().focusSelectedDay();

		expect(stop.moveTo).toHaveBeenCalledExactlyOnceWith(
			{ dayIndex: 1 },
			{ focus: true, preventScroll: true },
		);
	});
});
