'use client';

import { useWindowEvent } from '@mantine/hooks';

import { useLayerHold } from './useLayerHold';

/**
 * For a layer inside a modal frame: takes Esc before the frame does while it's
 * open, so one Esc closes only the layer. Mantine's modal listens on the
 * window, so a layer that closes itself on Esc listens there too.
 */
export function useEscapeLayer(open: boolean, onEscape?: () => void): void {
	useLayerHold(open, 'escape');

	useWindowEvent('keydown', (event) => {
		if (open && event.key === 'Escape') {
			onEscape?.();
		}
	});
}
