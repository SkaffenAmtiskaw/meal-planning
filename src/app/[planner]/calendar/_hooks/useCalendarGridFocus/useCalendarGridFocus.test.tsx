import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import { useCalendarGridFocus } from './useCalendarGridFocus';

describe('useCalendarGridFocus', () => {
	it("gives the provider's focusMeal", () => {
		const value = { focusMeal: vi.fn(), register: vi.fn() };
		const wrapper = ({ children }: { children: ReactNode }) => (
			<CalendarGridFocusContext.Provider value={value}>
				{children}
			</CalendarGridFocusContext.Provider>
		);

		const { result } = renderHook(() => useCalendarGridFocus(), { wrapper });

		expect(result.current.focusMeal).toBe(value.focusMeal);
	});

	it('throws outside a CalendarGridFocusProvider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => renderHook(() => useCalendarGridFocus())).toThrow(
			'useCalendarGridFocus must be used within a CalendarGridFocusProvider',
		);
	});
});
