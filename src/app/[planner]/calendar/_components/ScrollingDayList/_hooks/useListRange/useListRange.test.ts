import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { getListWindowDates } from './getListWindowDates';
import { useListRange } from './useListRange';

vi.mock('./getListWindowDates', () => ({
	getListWindowDates: vi.fn(),
}));

const opening = DateTime.local(2027, 4, 5);
const far = DateTime.local(2027, 9, 1);
const windowAround = (anchor: DateTime) =>
	[-1, 0, 1].map((offset) => anchor.plus({ days: offset }));

describe('useListRange', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(getListWindowDates).mockImplementation(windowAround);
	});

	it('draws the window of days around the opening day', () => {
		const { result } = renderHook(() => useListRange(opening));

		expect(getListWindowDates).toHaveBeenCalledWith(opening);
		expect(result.current.days.map((day) => day.toISODate())).toEqual([
			'2027-04-04',
			'2027-04-05',
			'2027-04-06',
		]);
	});

	it('keeps the window around the opening day as the day it is given changes', () => {
		const { rerender } = renderHook((day) => useListRange(day), {
			initialProps: opening,
		});

		rerender(DateTime.local(2027, 4, 6));

		expect(getListWindowDates).toHaveBeenLastCalledWith(opening);
	});

	it('counts a day as loaded only when the window holds it, whatever its time', () => {
		const { result } = renderHook(() => useListRange(opening));

		expect(result.current.isLoaded(DateTime.local(2027, 4, 6, 18, 30))).toBe(
			true,
		);
		expect(result.current.isLoaded(DateTime.local(2027, 4, 7))).toBe(false);
	});

	it('restarts the window around the day it is given', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.restartAround(far, () => {});
		});

		expect(getListWindowDates).toHaveBeenLastCalledWith(far);
		expect(result.current.isLoaded(far)).toBe(true);
		expect(result.current.isLoaded(opening)).toBe(false);
	});

	it('runs onArrive once, after the restarted window is drawn', () => {
		const { result, rerender } = renderHook(() => useListRange(opening));
		const drawnWhenArrived: (string | null | undefined)[] = [];
		const onArrive = vi.fn(() => {
			const anchor = vi.mocked(getListWindowDates).mock.lastCall?.[0];
			drawnWhenArrived.push(anchor?.toISODate());
		});

		act(() => {
			result.current.restartAround(far, onArrive);
		});
		rerender();

		expect(onArrive).toHaveBeenCalledTimes(1);
		expect(drawnWhenArrived).toEqual(['2027-09-01']);
	});
});
