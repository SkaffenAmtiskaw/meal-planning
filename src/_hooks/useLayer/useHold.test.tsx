import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayerProvider } from './LayerProvider';
import { LayersContext } from './LayersContext';
import { useHold } from './useHold';
import type { Hold, LayerList } from './types';

let list: LayerList;

const layer = {
	id: 'modal',
	props: {} as never,
	close: vi.fn(),
	boxRef: { current: null },
};

const inLayer = ({ children }: { children: ReactNode }) => (
	<LayersContext.Provider value={list}>
		<LayerProvider value={layer}>{children}</LayerProvider>
	</LayersContext.Provider>
);

const holds = () => list.getState().holds;

describe('useHold', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	it('holds for the layer it’s drawn in while held', () => {
		renderHook(() => useHold(true, 'outsideClick'), { wrapper: inLayer });

		expect(holds()).toEqual([{ layerId: 'modal', kind: 'outsideClick' }]);
	});

	it('holds for the page with no layer around it', () => {
		renderHook(() => useHold(true, 'outsideClick'), {
			wrapper: ({ children }: { children: ReactNode }) => (
				<LayersContext.Provider value={list}>{children}</LayersContext.Provider>
			),
		});

		expect(holds()).toEqual([{ layerId: null, kind: 'outsideClick' }]);
	});

	it('holds nothing while not held, and lets go once it stops', () => {
		const { rerender } = renderHook(
			({ held }) => useHold(held, 'outsideClick'),
			{ wrapper: inLayer, initialProps: { held: true } },
		);

		rerender({ held: false });

		expect(holds()).toEqual([]);
	});

	it('runs the latest Esc handler without holding again', () => {
		const first = vi.fn();
		const latest = vi.fn();
		const { rerender } = renderHook(
			({ onEscape }) => useHold(true, 'escape', onEscape),
			{ wrapper: inLayer, initialProps: { onEscape: first } },
		);

		rerender({ onEscape: latest });
		(holds()[0] as Extract<Hold, { kind: 'escape' }>).onEscape?.();

		expect(holds()).toHaveLength(1);
		expect(latest).toHaveBeenCalledOnce();
		expect(first).not.toHaveBeenCalled();
	});

	it('runs nothing on Esc for a hold with no handler', () => {
		renderHook(() => useHold(true, 'escape'), { wrapper: inLayer });

		expect(() =>
			(holds()[0] as Extract<Hold, { kind: 'escape' }>).onEscape?.(),
		).not.toThrow();
	});

	it('runs its handler as a close override', () => {
		const onClose = vi.fn();
		renderHook(() => useHold(true, 'close', onClose), { wrapper: inLayer });

		(holds()[0] as Extract<Hold, { kind: 'close' }>).onClose();

		expect(onClose).toHaveBeenCalledOnce();
	});
});
