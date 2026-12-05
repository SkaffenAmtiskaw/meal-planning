import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { AnnounceContext } from './AnnounceContext';
import { useAnnounce } from './useAnnounce';

describe('useAnnounce', () => {
	it("returns the provider's announce inside an AnnounceProvider", () => {
		const announce = vi.fn();
		const wrapper = ({ children }: { children: ReactNode }) => (
			<AnnounceContext.Provider value={announce}>
				{children}
			</AnnounceContext.Provider>
		);

		const { result } = renderHook(() => useAnnounce(), { wrapper });

		expect(result.current).toBe(announce);
	});

	it('throws outside an AnnounceProvider', () => {
		expect(() => renderHook(() => useAnnounce())).toThrow(
			'useAnnounce must be used within an AnnounceProvider',
		);
	});
});
