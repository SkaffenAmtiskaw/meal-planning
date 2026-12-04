import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import { CalendarContext, useCalendarContext } from './CalendarContext';
import type { CalendarContextValue } from './types';

describe('useCalendarContext', () => {
	it('throws when used outside provider', () => {
		expect(() => renderHook(() => useCalendarContext())).toThrow(
			'useCalendarContext must be used within a CalendarProvider',
		);
	});

	it('returns context value when inside provider', () => {
		const mockValue: CalendarContextValue = {
			selectedDate: DateTime.local(2024, 6, 15),
			viewType: 'month',
			jump: null,
			setSelectedDate: vi.fn(),
			setViewType: vi.fn(),
			navigateToDate: vi.fn(),
			goToToday: vi.fn(),
			goToPrevious: vi.fn(),
			goToNext: vi.fn(),
		};
		const wrapper = ({ children }: { children: ReactNode }) => (
			<CalendarContext.Provider value={mockValue}>
				{children}
			</CalendarContext.Provider>
		);

		const { result } = renderHook(() => useCalendarContext(), { wrapper });

		expect(result.current).toBe(mockValue);
	});
});
