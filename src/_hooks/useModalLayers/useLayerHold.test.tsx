import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { ModalLayersProvider } from './ModalLayersProvider';
import { useLayerHold } from './useLayerHold';
import type { RegisterLayer } from './types';

describe('useLayerHold', () => {
	const renderInFrame = (initialOpen: boolean) => {
		const release = vi.fn();
		const register = vi.fn<RegisterLayer>(() => release);
		const layer = renderHook(
			({ open }: { open: boolean }) => useLayerHold(open, 'escape'),
			{
				initialProps: { open: initialOpen },
				wrapper: ({ children }: { children: ReactNode }) => (
					<ModalLayersProvider value={register}>{children}</ModalLayersProvider>
				),
			},
		);
		return { register, release, layer };
	};

	it('registers its hold with the frame while the layer is open', () => {
		const { register } = renderInFrame(true);

		expect(register).toHaveBeenCalledExactlyOnceWith('escape');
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

	it('does nothing outside a frame', () => {
		expect(() => renderHook(() => useLayerHold(true, 'escape'))).not.toThrow();
	});
});
