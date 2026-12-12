import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useRegisterScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import { type ScrollToItem, useOnVisible, useScrollToItem } from '@/_hooks';

import { ScrollingDayList } from './ScrollingDayList';

import { useListRange } from './_hooks/useListRange/useListRange';
import { useOpenOnDay } from './_hooks/useOpenOnDay/useOpenOnDay';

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

vi.mock(
	'#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets',
	() => ({
		useListFocusTargets: vi.fn(),
	}),
);

const selectedDate = DateTime.local(2024, 10, 15);
const days = [14, 15, 16].map((day) => DateTime.local(2024, 10, day));
const itemRef = vi.fn((key: string) => Object.assign(vi.fn(), { key }));
const scrollTo = vi.fn<ScrollToItem<string>['scrollTo']>();
const canScrollTo = vi.fn<ScrollToItem<string>['canScrollTo']>(() => true);
const restartAround = vi.fn();
const extendEnd = vi.fn();

describe('ScrollingDayList', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		vi.mocked(useListRange).mockReturnValue({
			days,
			extendEnd,
			restartAround,
		});
		vi.mocked(useScrollToItem<string>).mockReturnValue({
			itemRef,
			scrollTo,
			canScrollTo,
			items: { current: new Map() },
		});
	});

	it('registers the list, reaching each day by its ISO date', () => {
		render(<ScrollingDayList renderDay={() => null} />);

		const list = vi.mocked(useRegisterScrollToDay).mock.lastCall?.[0];
		expect(list?.restartAround).toBe(restartAround);
		list?.scrollTo(days[2] as DateTime, 'smooth');
		expect(scrollTo).toHaveBeenCalledWith('2024-10-16', 'smooth');
		expect(list?.canScrollTo(days[2] as DateTime)).toBe(true);
		expect(canScrollTo).toHaveBeenCalledWith('2024-10-16');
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
			vi.mocked(useOnVisible).mock.lastCall?.[1]();
		});

		expect(extendEnd).toHaveBeenCalledTimes(1);
	});

	it('watches with a fresh marker once the last day moves', () => {
		const { rerender } = render(<ScrollingDayList renderDay={() => null} />);
		const firstMarker = vi.mocked(useOnVisible).mock.lastCall?.[0];

		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(vi.mocked(useOnVisible).mock.lastCall?.[0]).toBe(firstMarker);

		vi.mocked(useListRange).mockReturnValue({
			days: [...days, DateTime.local(2024, 10, 17)],
			extendEnd,
			restartAround,
		});
		rerender(<ScrollingDayList renderDay={() => null} />);
		expect(vi.mocked(useOnVisible).mock.lastCall?.[0]).not.toBe(firstMarker);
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
