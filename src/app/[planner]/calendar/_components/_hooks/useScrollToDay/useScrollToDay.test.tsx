import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { ScrollToDayContext } from './ScrollToDayContext';
import { useScrollToDay } from './useScrollToDay';

describe('useScrollToDay', () => {
	it("gives the provider's scrollToDay", () => {
		const value = { scrollToDay: vi.fn(), register: vi.fn() };
		const wrapper = ({ children }: { children: ReactNode }) => (
			<ScrollToDayContext.Provider value={value}>
				{children}
			</ScrollToDayContext.Provider>
		);

		const { result } = renderHook(() => useScrollToDay(), { wrapper });

		expect(result.current.scrollToDay).toBe(value.scrollToDay);
	});

	it('throws outside a ScrollToDayProvider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => renderHook(() => useScrollToDay())).toThrow(
			'useScrollToDay must be used within a ScrollToDayProvider',
		);
	});
});
