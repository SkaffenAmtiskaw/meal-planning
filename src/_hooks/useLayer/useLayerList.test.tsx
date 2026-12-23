import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayersContext } from './LayersContext';
import { useLayerList } from './useLayerList';

describe('useLayerList', () => {
	it('gives the app’s list', () => {
		const list = createLayerList();

		const { result } = renderHook(() => useLayerList(), {
			wrapper: ({ children }: { children: ReactNode }) => (
				<LayersContext.Provider value={list}>{children}</LayersContext.Provider>
			),
		});

		expect(result.current).toBe(list);
	});

	it('throws outside LayersProvider', () => {
		expect(() => renderHook(() => useLayerList())).toThrow(/LayersProvider/);
	});
});
