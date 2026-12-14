import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import { registeredView } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';

import { useFollowMealFocus } from './useFollowMealFocus';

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

vi.mock('#calendar/_components/_utils/regionFocusLookups', () => ({
	regionFocusLookups: vi.fn(() => lookups),
}));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

const ZONE = 'America/Denver';
const lookups = { focusMealTarget: vi.fn(), focusDay: vi.fn() };
const isDrawn = vi.fn((_day: DateTime) => true);
const jumpTo = vi.fn((_day: DateTime, _onArrive: () => void) => {});
const region = document.createElement('div');

const request = {
	target: 'card' as const,
	mealId: 'meal-1',
	date: '2027-06-03',
	fallbackDate: '2026-12-08',
};

const follow = () => {
	renderHook(() =>
		useFollowMealFocus({ current: region }, { isDrawn, jumpTo }),
	);
	registeredView().focusMeal(request);
};

describe('useFollowMealFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate: DateTime.local(2026, 12, 6, { zone: ZONE }),
		} as Partial<CalendarContextValue> as CalendarContextValue);
	});

	it("asks about the request's day in the calendar's time zone", () => {
		follow();

		const day = isDrawn.mock.lastCall?.[0];
		expect(day?.toISODate()).toBe('2027-06-03');
		expect(day?.zoneName).toBe(ZONE);
	});

	it('answers in the usual order where the meal is, on a day the list draws', () => {
		follow();

		expect(regionFocusLookups).toHaveBeenCalledWith(region);
		expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
		expect(jumpTo).not.toHaveBeenCalled();
	});

	describe("on a day the list doesn't draw", () => {
		beforeEach(() => {
			isDrawn.mockReturnValue(false);
		});

		it('takes the list to the day, and waits for it to arrive', () => {
			follow();

			const day = jumpTo.mock.lastCall?.[0];
			expect(day?.toISODate()).toBe('2027-06-03');
			expect(day?.zoneName).toBe(ZONE);
			expect(focusMealOrDay).not.toHaveBeenCalled();
		});

		it('once the list arrives, answers in the usual order without scrolling', () => {
			follow();

			jumpTo.mock.lastCall?.[1]();

			expect(regionFocusLookups).toHaveBeenCalledWith(region, {
				preventScroll: true,
			});
			expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
		});
	});
});
