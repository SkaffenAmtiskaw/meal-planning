import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';

import { useOpenDayInList } from './useOpenDayInList';

import { useCalendarContext } from '../../CalendarContext';

vi.mock('../../CalendarContext', () => ({ useCalendarContext: vi.fn() }));

vi.mock(
	'#calendar/_components/_hooks/useCalendarFocus',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useCalendarFocus'
		),
);

it('shows the list at the day, and asks for focus on it', () => {
	const setSelectedDate = vi.fn();
	const setViewType = vi.fn();
	const focusDay = vi.fn();
	vi.mocked(useCalendarContext).mockReturnValue({
		selectedDate: DateTime.local(2024, 3, 15),
		viewType: 'month',
		setSelectedDate,
		setViewType,
		goToPrevious: vi.fn(),
		goToNext: vi.fn(),
	});
	vi.mocked(useCalendarFocus).mockReturnValue({ focusMeal: vi.fn(), focusDay });
	const { result } = renderHook(() => useOpenDayInList());
	const day = DateTime.local(2024, 4, 2);

	result.current(day);

	expect(setViewType).toHaveBeenCalledExactlyOnceWith('list');
	expect(setSelectedDate).toHaveBeenCalledExactlyOnceWith(day);
	expect(focusDay).toHaveBeenCalledExactlyOnceWith('2024-04-02');
});
