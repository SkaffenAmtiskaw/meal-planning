import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { useMediaQuery } from '@mantine/hooks';

import { IsMobileContext } from './IsMobileContext';
import { useIsMobile } from './useIsMobile';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

describe('useIsMobile', () => {
	it("returns the provider's value without listening to the window itself", () => {
		const wrapper = ({ children }: { children: ReactNode }) => (
			<IsMobileContext.Provider value={true}>
				{children}
			</IsMobileContext.Provider>
		);

		const { result } = renderHook(() => useIsMobile(), { wrapper });

		expect(result.current).toBe(true);
		expect(useMediaQuery).not.toHaveBeenCalled();
	});

	it('throws outside an IsMobileProvider', () => {
		expect(() => renderHook(() => useIsMobile())).toThrow(
			'useIsMobile must be used within an IsMobileProvider',
		);
	});
});
