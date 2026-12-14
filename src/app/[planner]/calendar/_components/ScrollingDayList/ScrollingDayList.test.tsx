import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import {
	type ScrollToDayList,
	useRegisterScrollToDay,
} from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import {
	type ScrollToItem,
	useHoldTopItem,
	useOnVisible,
	useScrollToItem,
} from '@/_hooks';

import { ScrollingDayList } from './ScrollingDayList';

import { useFollowMealFocus } from './_hooks/useFollowMealFocus/useFollowMealFocus';
import { useListRange } from './_hooks/useListRange/useListRange';
import { useOpenOnDay } from './_hooks/useOpenOnDay/useOpenOnDay';
import { useTopDaySelection } from './_hooks/useTopDaySelection/useTopDaySelection';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

vi.mock('./_hooks/useListRange/useListRange', () => ({
	useListRange: vi.fn(),
}));

vi.mock('./_hooks/useOpenOnDay/useOpenOnDay', () => ({
	useOpenOnDay: vi.fn(),
}));

vi.mock('./_hooks/useTopDaySelection/useTopDaySelection', () => ({
	useTopDaySelection: vi.fn(),
}));

vi.mock(
	'#calendar/_components/_hooks/useScrollToDay',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useScrollToDay'
		),
);

vi.mock('./_hooks/useFollowMealFocus/useFollowMealFocus', () => ({
	useFollowMealFocus: vi.fn(),
}));

const selectedDate = DateTime.local(2024, 10, 15);
const days = [14, 15, 16].map((day) => DateTime.local(2024, 10, day));
const itemRef = vi.fn((key: string) => Object.assign(vi.fn(), { key }));
const scrollTo = vi.fn<ScrollToItem<string>['scrollTo']>();
const canScrollTo = vi.fn<ScrollToItem<string>['canScrollTo']>(() => true);
const restartAround = vi.fn();
const isLoaded = vi.fn();
const extendStart = vi.fn();
const extendEnd = vi.fn();
const extendEndTo = vi.fn();
const recheckTopDay = vi.fn();
const withTopDay = (topDay: DateTime) => ({ topDay, recheckTopDay });

/**
 * The latest watch of the marker on one side of the list of days, found by
 * where its element sits, since both markers are watched on every render.
 */
const markerWatch = (side: 'before' | 'after') => {
	const list = screen.getByRole('list');
	const watch = vi.mocked(useOnVisible).mock.calls.findLast(([ref]) => {
		const marker = ref.current;
		if (!marker?.isConnected) return false;
		const isBefore = Boolean(
			marker.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING,
		);
		return isBefore === (side === 'before');
	});
	if (!watch) throw new Error(`No marker ${side} the list was watched.`);
	return { marker: watch[0], reach: watch[1] };
};

const registeredList = (): ScrollToDayList => {
	const list = vi.mocked(useRegisterScrollToDay).mock.lastCall?.[0];
	if (!list) throw new Error('No list was registered.');
	return list;
};

describe('ScrollingDayList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		vi.mocked(useListRange).mockReturnValue({
			days,
			isLoaded,
			extendStart,
			extendEnd,
			extendEndTo,
			restartAround,
		});
		vi.mocked(useTopDaySelection).mockReturnValue(withTopDay(selectedDate));
		vi.mocked(useScrollToItem<string>).mockReturnValue({
			itemRef,
			scrollTo,
			canScrollTo,
			items: { current: new Map() },
		});
	});

	it('registers the list, reaching each day by its ISO date', () => {
		render(<ScrollingDayList renderDay={() => null} />);

		const list = registeredList();
		list.scrollTo(days[2] as DateTime, 'smooth');
		expect(scrollTo).toHaveBeenCalledWith('2024-10-16', 'smooth');
	});

	it('finds the day at the top again once a restart has arrived, since a jump to the same scroll position fires no scroll', () => {
		const far = DateTime.local(2027, 3, 15);
		const onArrive = vi.fn();
		render(<ScrollingDayList renderDay={() => null} />);

		registeredList().restartAround(far, onArrive);
		expect(restartAround).toHaveBeenCalledWith(far, expect.any(Function));
		expect(recheckTopDay).not.toHaveBeenCalled();
		restartAround.mock.lastCall?.[1]();

		expect(onArrive).toHaveBeenCalledOnce();
		expect(recheckTopDay).toHaveBeenCalledOnce();
		expect(onArrive.mock.invocationCallOrder[0]).toBeLessThan(
			recheckTopDay.mock.invocationCallOrder[0] as number,
		);
	});

	it("follows a meal's focus with the range's drawn days, the same restart that finds the top day again, and a scroll by ISO date", () => {
		const far = DateTime.local(2027, 3, 15);
		const onArrive = vi.fn();
		render(<ScrollingDayList renderDay={() => null} />);
		const [regionRef, range, scrollToDay] =
			vi.mocked(useFollowMealFocus).mock.lastCall ?? [];

		expect(regionRef?.current).toBeInstanceOf(HTMLDivElement);
		expect(range?.isLoaded).toBe(isLoaded);
		range?.restartAround(far, onArrive);
		expect(restartAround).toHaveBeenCalledWith(far, expect.any(Function));
		restartAround.mock.lastCall?.[1]();
		expect(onArrive).toHaveBeenCalledOnce();
		expect(recheckTopDay).toHaveBeenCalledOnce();
		scrollToDay?.(far, 'instant');
		expect(scrollTo).toHaveBeenCalledWith('2027-03-15', 'instant');
	});

	describe('isNear', () => {
		// The window around March 10 runs from February 24 to March 30.
		beforeEach(() => {
			vi.mocked(useTopDaySelection).mockReturnValue(
				withTopDay(DateTime.local(2027, 3, 10)),
			);
		});

		it('finds a day near when it can scroll to it and it sits in the window around the top day', () => {
			render(<ScrollingDayList renderDay={() => null} />);

			expect(registeredList().isNear(DateTime.local(2027, 3, 20))).toBe(true);
			expect(canScrollTo).toHaveBeenCalledWith('2027-03-20');
		});

		it('finds a day it can scroll to outside the window around the top day far', () => {
			render(<ScrollingDayList renderDay={() => null} />);

			expect(registeredList().isNear(DateTime.local(2027, 4, 5))).toBe(false);
		});

		it("finds a day inside the window that it can't scroll to the top far", () => {
			canScrollTo.mockReturnValueOnce(false);
			render(<ScrollingDayList renderDay={() => null} />);

			expect(registeredList().isNear(DateTime.local(2027, 3, 20))).toBe(false);
		});
	});

	it('draws the window around each new top day, with three weeks below its last day', () => {
		const { rerender } = render(<ScrollingDayList renderDay={() => null} />);
		expect(extendEndTo.mock.lastCall?.[0].toISODate()).toBe('2024-11-25');

		// The window around March 10 ends on March 30.
		vi.mocked(useTopDaySelection).mockReturnValue(
			withTopDay(DateTime.local(2027, 3, 10)),
		);
		rerender(<ScrollingDayList renderDay={() => null} />);

		expect(extendEndTo.mock.lastCall?.[0].toISODate()).toBe('2027-04-20');
	});

	it('opens on the selected day, scrolling to it by its ISO date', () => {
		render(<ScrollingDayList renderDay={() => null} />);

		const [scrollToDay, day] = vi.mocked(useOpenOnDay).mock.lastCall ?? [];
		expect(day).toBe(selectedDate);
		scrollToDay?.(days[1] as DateTime, 'instant');
		expect(scrollTo).toHaveBeenCalledWith('2024-10-15', 'instant');
	});

	it('draws each day of the range around the selected day as a list item', () => {
		render(<ScrollingDayList renderDay={(date) => date.toISODate()} />);

		expect(useListRange).toHaveBeenCalledWith(selectedDate);
		expect(
			screen.getAllByRole('listitem').map((item) => item.textContent),
		).toEqual(['2024-10-14', '2024-10-15', '2024-10-16']);
	});

	it('asks the range for more days when the marker after the last day comes within reach', () => {
		render(<ScrollingDayList renderDay={() => null} />);

		act(() => {
			markerWatch('after').reach();
		});

		expect(extendEnd).toHaveBeenCalledTimes(1);
		expect(extendStart).not.toHaveBeenCalled();
	});

	it('watches with a fresh marker once the last day moves', () => {
		const { rerender } = render(<ScrollingDayList renderDay={() => null} />);
		const firstMarker = markerWatch('after').marker;

		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(markerWatch('after').marker).toBe(firstMarker);

		vi.mocked(useListRange).mockReturnValue({
			days: [...days, DateTime.local(2024, 10, 17)],
			isLoaded,
			extendStart,
			extendEnd,
			extendEndTo,
			restartAround,
		});
		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(markerWatch('after').marker).not.toBe(firstMarker);
	});

	it('asks for a batch before the first day when the marker before it comes within reach, putting back the day it held at the top before the batch', () => {
		const putBack = vi.fn();
		const holdTopItem = vi.fn(() => putBack);
		vi.mocked(useHoldTopItem<string>).mockReturnValue(holdTopItem);
		render(<ScrollingDayList renderDay={() => null} />);
		const items = vi.mocked(useScrollToItem<string>).mock.results[0]?.value
			.items;
		expect(useHoldTopItem).toHaveBeenCalledWith(expect.anything(), items, {
			offset: 12,
		});

		act(() => {
			markerWatch('before').reach();
		});

		expect(extendStart).toHaveBeenCalledExactlyOnceWith(putBack);
		expect(holdTopItem).toHaveBeenCalledOnce();
		expect(extendEnd).not.toHaveBeenCalled();
	});

	it('watches with a fresh marker once the first day moves', () => {
		const { rerender } = render(<ScrollingDayList renderDay={() => null} />);
		const firstMarker = markerWatch('before').marker;

		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(markerWatch('before').marker).toBe(firstMarker);

		vi.mocked(useListRange).mockReturnValue({
			days: [DateTime.local(2024, 10, 13), ...days],
			isLoaded,
			extendStart,
			extendEnd,
			extendEndTo,
			restartAround,
		});
		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(markerWatch('before').marker).not.toBe(firstMarker);
	});

	it("attaches each day's scroll ref, for its ISO date, to its list item", () => {
		const refs = new Map<string, ReturnType<typeof vi.fn>>();
		itemRef.mockImplementation((key: string) => {
			const ref = vi.fn();
			refs.set(key, ref);
			return Object.assign(ref, { key });
		});

		render(<ScrollingDayList renderDay={(date) => date.toISODate()} />);

		const [, middle] = screen.getAllByRole('listitem');
		expect(refs.get('2024-10-15')).toHaveBeenCalledWith(middle);
	});
});
