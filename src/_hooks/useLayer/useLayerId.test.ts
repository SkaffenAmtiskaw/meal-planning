import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createElement, type ReactNode } from 'react';

import { LayerProvider } from './LayerProvider';
import { useLayerId } from './useLayerId';

const layer = {
	id: 'modal',
	props: {} as never,
	close: vi.fn(),
	boxRef: { current: null },
};

const inLayer = ({ children }: { children: ReactNode }) =>
	createElement(LayerProvider, { value: layer }, children);

describe('useLayerId', () => {
	it('gives the layer the content is drawn in', () => {
		const { result } = renderHook(() => useLayerId(), { wrapper: inLayer });

		expect(result.current).toBe('modal');
	});

	it('gives null for content on the page', () => {
		const { result } = renderHook(() => useLayerId());

		expect(result.current).toBeNull();
	});
});
