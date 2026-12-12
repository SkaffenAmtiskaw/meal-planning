import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useCalendarContext } from '#calendar/_components/Calendar';
import type { CalendarContextValue } from '#calendar/_components/Calendar/types';
import { useTopmostItem } from '@/_hooks';

import { useTopDaySelection } from './useTopDaySelection';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'#calendar/_components/Calendar',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_components/Calendar'),
);

const setSelectedDate = vi.fn();
const regionRef = { current: null };
const items = { current: new Map<string, HTMLElement>() };

describe('useTopDaySelection', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarContext).mockReturnValue({
			selectedDate: DateTime.local(2027, 4, 5, { zone: 'Pacific/Auckland' }),
			setSelectedDate,
		} as Partial<CalendarContextValue> as CalendarContextValue);
	});

	it('watches the items for the one at the top, less the offset', () => {
		renderHook(() => useTopDaySelection(regionRef, items, 12));

		expect(useTopmostItem).toHaveBeenCalledWith(
			regionRef,
			items,
			expect.objectContaining({ offset: 12 }),
		);
	});

	it("selects the day at the top, in the selected day's time zone", () => {
		renderHook(() => useTopDaySelection(regionRef, items, 12));

		act(() => {
			vi.mocked(useTopmostItem).mock.lastCall?.[2].onChange('2027-04-09');
		});

		const day = setSelectedDate.mock.lastCall?.[0] as DateTime;
		expect(day.toISO()).toBe(
			DateTime.local(2027, 4, 9, { zone: 'Pacific/Auckland' }).toISO(),
		);
	});

	it('returns the selected day until a day at the top is reported', () => {
		const { result } = renderHook(() =>
			useTopDaySelection(regionRef, items, 12),
		);

		expect(result.current.topDay.toISODate()).toBe('2027-04-05');
	});

	it('rechecks the day at the top through the items it watches', () => {
		const recheck = vi.fn();
		vi.mocked(useTopmostItem).mockReturnValue({ recheck });

		const { result } = renderHook(() =>
			useTopDaySelection(regionRef, items, 12),
		);

		expect(result.current.recheckTopDay).toBe(recheck);
	});

	it('returns the last day reported at the top', () => {
		const { result } = renderHook(() =>
			useTopDaySelection(regionRef, items, 12),
		);

		act(() => {
			vi.mocked(useTopmostItem).mock.lastCall?.[2].onChange('2027-04-09');
		});

		expect(result.current.topDay.toISODate()).toBe('2027-04-09');
	});
});
