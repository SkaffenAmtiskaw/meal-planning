import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { useCalendarFocus } from './useCalendarFocus';

describe('useCalendarFocus', () => {
	it("gives the provider's functions, without the two that only this folder's hooks use", () => {
		const focus = {
			focusMeal: vi.fn(),
			focusDay: vi.fn(),
			isDayOnScreen: vi.fn(),
			focusSelectedDay: vi.fn(),
		};
		const value = { ...focus, afterRedraw: vi.fn(), register: vi.fn() };
		const wrapper = ({ children }: { children: ReactNode }) => (
			<CalendarFocusContext.Provider value={value}>
				{children}
			</CalendarFocusContext.Provider>
		);

		const { result } = renderHook(() => useCalendarFocus(), { wrapper });

		expect(result.current).toEqual(focus);
	});

	it('throws outside a CalendarFocusProvider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => renderHook(() => useCalendarFocus())).toThrow(
			'useCalendarFocus must be used within a CalendarFocusProvider',
		);
	});
});
