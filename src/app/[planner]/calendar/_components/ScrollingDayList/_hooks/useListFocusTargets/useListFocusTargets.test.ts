import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import { registeredView } from '#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus';
import { isInView } from '@/_utils/isInView';

import { useListFocusTargets } from './useListFocusTargets';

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

vi.mock('@/_utils/isInView', () => ({ isInView: vi.fn(() => true) }));

const ZONE = 'America/Denver';
const lookups = { focusMealTarget: vi.fn(), focusDay: vi.fn() };
const isDrawn = vi.fn((_day: DateTime) => true);
const canScrollTo = vi.fn((_day: DateTime) => true);
const scrollTo = vi.fn((_day: DateTime, _behavior: ScrollBehavior) => {});
const jumpTo = vi.fn((_day: DateTime, _onArrive: () => void) => {});
const region = document.createElement('div');
const drawnDay = document.createElement('li');
const items = { current: new Map([['2026-12-20', drawnDay]]) };

const request = {
	target: 'card' as const,
	mealId: 'meal-1',
	date: '2027-06-03',
	fallbackDate: '2026-12-08',
};

// The view the list registers, to send it a request.
const listView = (regionElement: HTMLElement | null = region) => {
	renderHook(() =>
		useListFocusTargets(
			{ current: regionElement },
			{ items, topGap: 12, isDrawn, canScrollTo, scrollTo, jumpTo },
		),
	);
	return registeredView();
};

const expectRequestedDay = (day: DateTime | undefined) => {
	expect(day?.toISODate()).toBe('2027-06-03');
	expect(day?.zoneName).toBe(ZONE);
};

describe('useListFocusTargets', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		isDrawn.mockReturnValue(true);
		canScrollTo.mockReturnValue(true);
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate: DateTime.local(2026, 12, 6, { zone: ZONE }),
		} as Partial<CalendarContextValue> as CalendarContextValue);
	});

	describe('focusMeal', () => {
		it("asks about the request's day in the calendar's time zone", () => {
			listView().focusMeal(request);

			expectRequestedDay(isDrawn.mock.lastCall?.[0]);
		});

		it('answers in the usual order where the meal is, on a day the list draws', () => {
			listView().focusMeal(request);

			expect(regionFocusLookups).toHaveBeenCalledWith(region);
			expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
			expect(scrollTo).not.toHaveBeenCalled();
			expect(jumpTo).not.toHaveBeenCalled();
		});

		describe("on a day the list doesn't draw", () => {
			beforeEach(() => {
				isDrawn.mockReturnValue(false);
			});

			it('takes the list to the day, and waits for it to arrive', () => {
				listView().focusMeal(request);

				expectRequestedDay(jumpTo.mock.lastCall?.[0]);
				expect(focusMealOrDay).not.toHaveBeenCalled();
			});

			it('once the list arrives, answers in the usual order without scrolling', () => {
				listView().focusMeal(request);

				jumpTo.mock.lastCall?.[1]();

				expect(regionFocusLookups).toHaveBeenCalledWith(region, {
					preventScroll: true,
				});
				expect(focusMealOrDay).toHaveBeenCalledWith(lookups, request);
			});
		});
	});

	describe('focusDay', () => {
		it('brings a day the list can scroll to its top there at once, then focuses it without scrolling', () => {
			listView().focusDay('2027-06-03');

			expectRequestedDay(canScrollTo.mock.lastCall?.[0]);
			const [day, behavior] = scrollTo.mock.lastCall ?? [];
			expectRequestedDay(day);
			expect(behavior).toBe('instant');
			expect(regionFocusLookups).toHaveBeenCalledWith(region, {
				preventScroll: true,
			});
			expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2027-06-03');
			expect(scrollTo.mock.invocationCallOrder[0]).toBeLessThan(
				lookups.focusDay.mock.invocationCallOrder[0] as number,
			);
			expect(jumpTo).not.toHaveBeenCalled();
		});

		// Such as a drawn day with too little below it to reach the top.
		it("takes the list to a day it can't scroll to its top, and focuses it without scrolling once the list arrives", () => {
			canScrollTo.mockReturnValue(false);
			listView().focusDay('2027-06-03');

			const [day, onArrive] = jumpTo.mock.lastCall ?? [];
			expectRequestedDay(day);
			expect(scrollTo).not.toHaveBeenCalled();
			expect(lookups.focusDay).not.toHaveBeenCalled();

			onArrive?.();

			expect(regionFocusLookups).toHaveBeenCalledWith(region, {
				preventScroll: true,
			});
			expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2027-06-03');
		});
	});

	describe('isDayOnScreen', () => {
		it.each([
			true,
			false,
		])("measures the day's item below the list's top gap, answering %s", (inView) => {
			vi.mocked(isInView).mockReturnValueOnce(inView);

			expect(listView().isDayOnScreen('2026-12-20')).toBe(inView);
			expect(isInView).toHaveBeenCalledWith(drawnDay, region, 12);
		});

		it("is false for a day the list doesn't draw", () => {
			expect(listView().isDayOnScreen('2027-06-03')).toBe(false);
			expect(isInView).not.toHaveBeenCalled();
		});

		it('is false with no region to show it in', () => {
			expect(listView(null).isDayOnScreen('2026-12-20')).toBe(false);
		});
	});

	it('focuses the selected day where it is, without scrolling or jumping', () => {
		listView().focusSelectedDay();

		expect(regionFocusLookups).toHaveBeenCalledWith(region, {
			preventScroll: true,
		});
		expect(lookups.focusDay).toHaveBeenCalledExactlyOnceWith('2026-12-06');
		expect(scrollTo).not.toHaveBeenCalled();
		expect(jumpTo).not.toHaveBeenCalled();
	});
});
