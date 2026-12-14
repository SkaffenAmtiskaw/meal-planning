import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { getDaysBetween } from '@/_utils/getDaysBetween';

import { getListWindow } from './getListWindow';
import { useListRange } from './useListRange';

vi.mock('./getListWindow', () => ({
	getListWindow: vi.fn(),
}));

vi.mock('@/_utils/getDaysBetween', () => ({
	getDaysBetween: vi.fn(),
}));

const opening = DateTime.local(2027, 4, 5);
const far = DateTime.local(2027, 9, 1);
const windowAround = (anchor: DateTime) => ({
	start: anchor.minus({ days: 1 }),
	end: anchor.plus({ days: 1 }),
});
const drawnEnds = () => {
	const [start, end] = vi.mocked(getDaysBetween).mock.lastCall ?? [];
	return [start?.toISODate(), end?.toISODate()];
};

describe('useListRange', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(getListWindow).mockImplementation(windowAround);
	});

	it('draws the days between the ends of the window around the opening day', () => {
		const days = [opening];
		vi.mocked(getDaysBetween).mockReturnValue(days);

		const { result } = renderHook(() => useListRange(opening));

		expect(getListWindow).toHaveBeenCalledWith(opening);
		expect(drawnEnds()).toEqual(['2027-04-04', '2027-04-06']);
		expect(result.current.days).toBe(days);
	});

	it('keeps the window around the opening day as the day it is given changes', () => {
		const { rerender } = renderHook((day) => useListRange(day), {
			initialProps: opening,
		});

		rerender(DateTime.local(2027, 4, 6));

		expect(drawnEnds()).toEqual(['2027-04-04', '2027-04-06']);
	});

	it.each([
		[
			'the first day, at any time of day',
			DateTime.local(2027, 4, 4, 18, 30),
			true,
		],
		['the last day', DateTime.local(2027, 4, 6), true],
		['the day before the first', DateTime.local(2027, 4, 3), false],
		['the day after the last', DateTime.local(2027, 4, 7), false],
	])('finds %s loaded: %s', (_name, day, loaded) => {
		const { result } = renderHook(() => useListRange(opening));

		expect(result.current.isLoaded(day)).toBe(loaded);
	});

	it('finds the days of a restarted range loaded, and the days it left not', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.restartAround(far, () => {});
		});

		expect(result.current.isLoaded(far)).toBe(true);
		expect(result.current.isLoaded(opening)).toBe(false);
	});

	it('restarts with both ends around the day it is given', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.restartAround(far, () => {});
		});

		expect(getListWindow).toHaveBeenLastCalledWith(far);
		expect(drawnEnds()).toEqual(['2027-08-31', '2027-09-02']);
	});

	it('extends the end three weeks later, keeping the start', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.extendEnd();
		});
		act(() => {
			result.current.extendEnd();
		});

		expect(drawnEnds()).toEqual(['2027-04-04', '2027-05-18']);
	});

	it('moves the end to a later day, at the start of that day, keeping the start', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.extendEndTo(DateTime.local(2027, 4, 20, 18, 30));
		});

		const [start, end] = vi.mocked(getDaysBetween).mock.lastCall ?? [];
		expect(start?.toISODate()).toBe('2027-04-04');
		expect(end?.toISO()).toBe(DateTime.local(2027, 4, 20).toISO());
	});

	it('keeps the end when the day is not after it', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.extendEndTo(DateTime.local(2027, 4, 5));
		});

		expect(drawnEnds()).toEqual(['2027-04-04', '2027-04-06']);
	});

	it('moves the end of a restarted range without running its onArrive again', () => {
		const { result } = renderHook(() => useListRange(opening));
		const onArrive = vi.fn();
		act(() => {
			result.current.restartAround(far, onArrive);
		});

		act(() => {
			result.current.extendEndTo(DateTime.local(2027, 9, 10));
		});

		expect(drawnEnds()).toEqual(['2027-08-31', '2027-09-10']);
		expect(onArrive).toHaveBeenCalledTimes(1);
	});

	it('extends the end of a restarted range without running its onArrive again', () => {
		const { result } = renderHook(() => useListRange(opening));
		const onArrive = vi.fn();
		act(() => {
			result.current.restartAround(far, onArrive);
		});

		act(() => {
			result.current.extendEnd();
		});

		expect(drawnEnds()).toEqual(['2027-08-31', '2027-09-23']);
		expect(onArrive).toHaveBeenCalledTimes(1);
	});

	it('extends the start three weeks earlier, keeping the end', () => {
		const { result } = renderHook(() => useListRange(opening));

		act(() => {
			result.current.extendStart(() => {});
		});
		act(() => {
			result.current.extendStart(() => {});
		});

		expect(drawnEnds()).toEqual(['2027-02-21', '2027-04-06']);
	});

	it("runs a batch's onDrawn once, after its days are drawn", () => {
		const { result, rerender } = renderHook(() => useListRange(opening));
		const drawnWhenRun: ReturnType<typeof drawnEnds>[] = [];
		const onDrawn = vi.fn(() => {
			drawnWhenRun.push(drawnEnds());
		});

		act(() => {
			result.current.extendStart(onDrawn);
		});
		rerender();
		act(() => {
			result.current.extendEnd();
		});

		expect(onDrawn).toHaveBeenCalledTimes(1);
		expect(drawnWhenRun).toEqual([['2027-03-14', '2027-04-06']]);
	});

	it("runs a batch's onDrawn when the end grows before its days are drawn", () => {
		const { result } = renderHook(() => useListRange(opening));
		const onDrawn = vi.fn();

		act(() => {
			result.current.extendStart(onDrawn);
			result.current.extendEndTo(DateTime.local(2027, 4, 20));
			result.current.extendEnd();
		});

		expect(drawnEnds()).toEqual(['2027-03-14', '2027-05-11']);
		expect(onDrawn).toHaveBeenCalledTimes(1);
	});

	it('drops a waiting batch step when a restart comes before its days are drawn, so the restart lands on its day', () => {
		const { result } = renderHook(() => useListRange(opening));
		const onDrawn = vi.fn();
		const onArrive = vi.fn();

		act(() => {
			result.current.extendStart(onDrawn);
			result.current.restartAround(far, onArrive);
		});

		expect(drawnEnds()).toEqual(['2027-08-31', '2027-09-02']);
		expect(onArrive).toHaveBeenCalledTimes(1);
		expect(onDrawn).not.toHaveBeenCalled();
	});

	it('keeps a waiting restart step when a batch comes before its days are drawn, so the restart lands on its day', () => {
		const { result } = renderHook(() => useListRange(opening));
		const onDrawn = vi.fn();
		const onArrive = vi.fn();

		act(() => {
			result.current.restartAround(far, onArrive);
			result.current.extendStart(onDrawn);
		});

		expect(drawnEnds()).toEqual(['2027-08-10', '2027-09-02']);
		expect(onArrive).toHaveBeenCalledTimes(1);
		expect(onDrawn).not.toHaveBeenCalled();
	});

	it('runs onArrive once, after the restarted days are drawn', () => {
		const { result, rerender } = renderHook(() => useListRange(opening));
		const drawnWhenArrived: ReturnType<typeof drawnEnds>[] = [];
		const onArrive = vi.fn(() => {
			drawnWhenArrived.push(drawnEnds());
		});

		act(() => {
			result.current.restartAround(far, onArrive);
		});
		rerender();

		expect(onArrive).toHaveBeenCalledTimes(1);
		expect(drawnWhenArrived).toEqual([['2027-08-31', '2027-09-02']]);
	});
});
