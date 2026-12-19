import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useOpenDayInList } from './useOpenDayInList';

import { useCalendarContext } from '../../CalendarContext';

vi.mock('../../CalendarContext', () => ({ useCalendarContext: vi.fn() }));

it('shows the list at the day', () => {
	const setSelectedDate = vi.fn();
	const setViewType = vi.fn();
	vi.mocked(useCalendarContext).mockReturnValue({
		selectedDate: DateTime.local(2024, 3, 15),
		viewType: 'month',
		setSelectedDate,
		setViewType,
		goToPrevious: vi.fn(),
		goToNext: vi.fn(),
	});
	const { result } = renderHook(() => useOpenDayInList());
	const day = DateTime.local(2024, 4, 2);

	result.current(day);

	expect(setViewType).toHaveBeenCalledExactlyOnceWith('list');
	expect(setSelectedDate).toHaveBeenCalledExactlyOnceWith(day);
});
