import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';

import { useGoToDate } from './useGoToDate';

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

vi.mock(
	'#calendar/_components/_hooks/useScrollToDay',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useScrollToDay'
		),
);

const calls: string[] = [];
const setSelectedDate = vi.fn(() => calls.push('select'));
const scrollToDay = vi.fn(() => calls.push('scroll'));

describe('useGoToDate', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		calls.length = 0;
		vi.mocked(useCalendarContext).mockReturnValue({
			setSelectedDate,
		} as Partial<CalendarContextValue> as CalendarContextValue);
		vi.mocked(useScrollToDay).mockReturnValue({ scrollToDay });
	});

	it('selects the date, then brings it to the top of the list', () => {
		const date = DateTime.local(2027, 6, 3);
		const { result } = renderHook(() => useGoToDate());

		result.current(date);

		expect(setSelectedDate).toHaveBeenCalledExactlyOnceWith(date);
		expect(scrollToDay).toHaveBeenCalledExactlyOnceWith(date);
		expect(calls).toEqual(['select', 'scroll']);
	});
});
