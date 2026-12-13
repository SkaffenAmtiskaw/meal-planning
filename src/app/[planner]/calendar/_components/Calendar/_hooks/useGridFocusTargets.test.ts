import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import {
	type MealFocusTargetKind,
	useRegisterCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';

import { useGridFocusTargets } from './useGridFocusTargets';

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

// What the hook registers with the page's calendar focus.
const gridFocus = () => {
	const grid = vi.mocked(useRegisterCalendarFocus).mock.lastCall?.[0];
	if (!grid) throw new Error('The grid did not register.');
	return grid;
};

const days = [
	DateTime.local(2025, 9, 1),
	DateTime.local(2025, 9, 2),
	DateTime.local(2025, 9, 3),
];

const request = (
	mealId: string,
	{
		target = 'card',
		date = '2025-09-02',
		fallbackDate = '2025-09-01',
	}: {
		target?: MealFocusTargetKind;
		date?: string;
		fallbackDate?: string;
	} = {},
) => ({ target, mealId, date, fallbackDate });

// A tab stop whose only drawn meal card is meal 'a', on the second day.
const tabStop = () => ({
	moveTo: vi.fn(),
	drawnMealDay: vi.fn((mealId: string) => (mealId === 'a' ? 1 : undefined)),
});

describe('useGridFocusTargets', () => {
	it("moves the tab stop to a meal's drawn card, with focus", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		gridFocus().focusMeal(request('a'));

		expect(stop.moveTo).toHaveBeenCalledTimes(1);
		expect(stop.moveTo).toHaveBeenCalledWith(
			{ dayIndex: 1, mealId: 'a' },
			{ focus: true },
		);
	});

	it("moves the tab stop to the meal's day when its card isn't drawn", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		gridFocus().focusMeal(request('b', { date: '2025-09-03' }));

		expect(stop.moveTo).toHaveBeenCalledTimes(1);
		expect(stop.moveTo).toHaveBeenCalledWith({ dayIndex: 2 }, { focus: true });
	});

	it.each([
		'editButton',
		'moreButton',
	] as const)("moves the tab stop to the meal's day for its %s, since the grids draw only its card", (target) => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		gridFocus().focusMeal(request('a', { target }));

		expect(stop.moveTo).toHaveBeenCalledTimes(1);
		expect(stop.moveTo).toHaveBeenCalledWith({ dayIndex: 1 }, { focus: true });
	});

	it("moves the tab stop to the fallback day when the meal's day isn't on screen", () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		gridFocus().focusMeal(
			request('b', { date: '2025-10-01', fallbackDate: '2025-09-01' }),
		);

		expect(stop.moveTo).toHaveBeenCalledTimes(1);
		expect(stop.moveTo).toHaveBeenCalledWith({ dayIndex: 0 }, { focus: true });
	});

	it('moves nothing when neither day is on screen', () => {
		const stop = tabStop();
		renderHook(() => useGridFocusTargets(stop, days));

		gridFocus().focusMeal(
			request('b', { date: '2025-10-01', fallbackDate: '2025-10-02' }),
		);

		expect(stop.moveTo).not.toHaveBeenCalled();
	});
});
