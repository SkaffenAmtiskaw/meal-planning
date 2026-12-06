import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import type { ScrollToItem } from '@/_hooks';

import { useListScroll } from './useListScroll';

import { useCalendarContext } from '../../_components/Calendar';
import type {
	CalendarContextValue,
	CalendarJump,
} from '../../_components/Calendar/types';

vi.mock(
	'../../_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

const today = DateTime.local(2024, 6, 15);
const loaded = ['2024-06-14', '2024-06-15', '2024-06-16', '2024-06-17'];
const setSelectedDate = vi.fn();
const scrollTo = vi.fn<ScrollToItem<string>['scrollTo']>();

function setCalendar(
	selectedDate: DateTime,
	jump: CalendarJump | null = null,
): void {
	vi.mocked(useCalendarContext).mockReturnValue({
		selectedDate,
		jump,
		setSelectedDate,
	} as Partial<CalendarContextValue> as CalendarContextValue);
}

describe('useListScroll', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		scrollTo.mockImplementation((key) => loaded.includes(key));
	});

	it('does not replay a jump made before the list opened', () => {
		setCalendar(today, { date: today, id: 3 });

		const { rerender } = renderHook(() => useListScroll(scrollTo));
		rerender();

		expect(scrollTo).not.toHaveBeenCalled();
	});

	it('smooth-scrolls the day of a jump to the top', () => {
		setCalendar(today);
		const { rerender } = renderHook(() => useListScroll(scrollTo));

		const date = DateTime.local(2024, 6, 17);
		setCalendar(date, { date, id: 1 });
		rerender();

		expect(scrollTo).toHaveBeenCalledExactlyOnceWith('2024-06-17', 'smooth');
	});

	it('scrolls again on a second jump to the same day', () => {
		setCalendar(today);
		const { rerender } = renderHook(() => useListScroll(scrollTo));

		setCalendar(today, { date: today, id: 1 });
		rerender();
		setCalendar(today, { date: today, id: 2 });
		rerender();

		expect(scrollTo).toHaveBeenCalledTimes(2);
	});

	it('puts back the selected day it had before a jump to a day the list does not hold', () => {
		const opening = DateTime.local(2024, 6, 14);
		setCalendar(opening);
		const { rerender } = renderHook(() => useListScroll(scrollTo));

		const far = DateTime.local(2024, 9, 1);
		setCalendar(far, { date: far, id: 1 });
		rerender();

		expect(setSelectedDate).toHaveBeenCalledExactlyOnceWith(opening);
	});

	it('puts back the day selected by scrolling, rather than the opening day', () => {
		setCalendar(today);
		const { rerender } = renderHook(() => useListScroll(scrollTo));
		const scrolledTo = DateTime.local(2024, 6, 17);
		setCalendar(scrolledTo);
		rerender();

		const far = DateTime.local(2024, 9, 1);
		setCalendar(far, { date: far, id: 1 });
		rerender();

		expect(setSelectedDate).toHaveBeenCalledExactlyOnceWith(scrolledTo);
	});
});
