import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { ModalLayersProvider } from './ModalLayersProvider';
import { useLayerHold } from './useLayerHold';
import type { CloseLayer, HoldLayer, RegisterLayer } from './types';

describe('useLayerHold', () => {
	const renderInFrame = (initialOpen: boolean, onEscape?: () => void) => {
		const release = vi.fn();
		const register = vi.fn<RegisterLayer>(() => release);
		const layer = renderHook<boolean, { open: boolean; onEscape?: () => void }>(
			({ open, onEscape }) => useLayerHold(open, 'escape', onEscape),
			{
				initialProps: { open: initialOpen, onEscape },
				wrapper: ({ children }: { children: ReactNode }) => (
					<ModalLayersProvider value={register}>{children}</ModalLayersProvider>
				),
			},
		);
		return { register, release, layer };
	};

	// The layer the hook registered with the frame.
	const registeredLayer = (
		register: ReturnType<typeof renderInFrame>['register'],
	) => register.mock.calls[0]?.[0] as HoldLayer | undefined;

	it('registers its hold with the frame while the layer is open', () => {
		const { register } = renderInFrame(true);

		expect(register).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ hold: 'escape' }),
		);
	});

	it('reports that it is in a frame', () => {
		const { layer } = renderInFrame(true);

		expect(layer.result.current).toBe(true);
	});

	it('registers nothing while the layer is closed', () => {
		const { register } = renderInFrame(false);

		expect(register).not.toHaveBeenCalled();
	});

	it('releases its hold when the layer closes', () => {
		const { release, layer } = renderInFrame(true);

		layer.rerender({ open: false });

		expect(release).toHaveBeenCalledOnce();
	});

	it('releases its hold when the layer unmounts while open', () => {
		const { release, layer } = renderInFrame(true);

		layer.unmount();

		expect(release).toHaveBeenCalledOnce();
	});

	it('runs the latest Esc handler without registering again', () => {
		const first = vi.fn();
		const latest = vi.fn();
		const { register, layer } = renderInFrame(true, first);

		layer.rerender({ open: true, onEscape: latest });
		registeredLayer(register)?.onEscape?.();

		expect(register).toHaveBeenCalledOnce();
		expect(latest).toHaveBeenCalledOnce();
		expect(first).not.toHaveBeenCalled();
	});

	it('runs nothing on Esc for a layer with no handler', () => {
		const { register } = renderInFrame(true);

		expect(() => registeredLayer(register)?.onEscape?.()).not.toThrow();
	});

	it('registers a close layer whose close runs the handler', () => {
		const register = vi.fn<RegisterLayer>(() => () => {});
		const onClose = vi.fn();
		renderHook(() => useLayerHold(true, 'close', onClose), {
			wrapper: ({ children }: { children: ReactNode }) => (
				<ModalLayersProvider value={register}>{children}</ModalLayersProvider>
			),
		});

		(register.mock.calls[0]?.[0] as CloseLayer).onClose();

		expect(register).toHaveBeenCalledWith(
			expect.objectContaining({ hold: 'close' }),
		);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it('does nothing outside a frame, and says so', () => {
		const { result } = renderHook(() => useLayerHold(true, 'escape'));

		expect(result.current).toBe(false);
	});
});
