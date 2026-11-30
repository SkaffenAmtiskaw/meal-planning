'use client';

import { useWindowEvent } from '@mantine/hooks';

import { isEscapePress } from './isEscapePress';
import { useLayerHold } from './useLayerHold';

/**
 * For a layer that closes on Esc. Inside a modal frame it joins the frame's
 * layers, so one Esc reaches only the newest one. Outside a frame it runs
 * `onEscape` itself.
 */
export function useEscapeLayer(open: boolean, onEscape?: () => void): void {
	const inFrame = useLayerHold(open, 'escape', onEscape);
	const handlesItsOwnEscape = open && !inFrame;

	useWindowEvent('keydown', (event) => {
		if (handlesItsOwnEscape && isEscapePress(event)) {
			onEscape?.();
		}
	});
}
