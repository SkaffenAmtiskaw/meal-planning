import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarModalContext } from './CalendarModalContext';
import { useCalendarModal } from './useCalendarModal';
import type { CalendarModalContextValue } from './types';

describe('useCalendarModal', () => {
	it('throws when used outside provider', () => {
		expect(() => renderHook(() => useCalendarModal())).toThrow(
			'useCalendarModal must be used within a CalendarModalProvider',
		);
	});

	it('returns context value when inside provider', () => {
		const mockValue: CalendarModalContextValue = {
			state: { type: null, data: null },
			open: vi.fn(),
			close: vi.fn(),
		};
		const wrapper = ({ children }: { children: ReactNode }) => (
			<CalendarModalContext.Provider value={mockValue}>
				{children}
			</CalendarModalContext.Provider>
		);

		const { result } = renderHook(() => useCalendarModal(), { wrapper });

		expect(result.current).toBe(mockValue);
	});
});
