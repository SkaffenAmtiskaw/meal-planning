import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useCalendarModal } from './useCalendarModal';
import { useOpenAddMealOnDay } from './useOpenAddMealOnDay';

vi.mock(
	'./useCalendarModal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarModal'),
);

const open = vi.fn();

describe('useOpenAddMealOnDay', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarModal).mockReturnValue({
			state: { type: null, data: null },
			open,
			close: vi.fn(),
		});
	});

	it('opens Add Meal with the day filled in', () => {
		const { result } = renderHook(() =>
			useOpenAddMealOnDay(DateTime.local(2026, 11, 21)),
		);

		result.current();

		expect(open).toHaveBeenCalledWith('add_meal', {
			initialDate: '2026-11-21',
		});
	});

	it('opens Add Meal with no day filled in when the date has no ISO representation', () => {
		const noIsoDate = DateTime.local(2026, 11, 21);
		vi.spyOn(noIsoDate, 'toISODate').mockReturnValue(null);
		const { result } = renderHook(() => useOpenAddMealOnDay(noIsoDate));

		result.current();

		expect(open).toHaveBeenCalledWith('add_meal', { initialDate: undefined });
	});
});
