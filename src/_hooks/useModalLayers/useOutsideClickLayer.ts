'use client';

import { useLayerHold } from './useLayerHold';

/**
 * For a layer inside a modal frame: while it's open, a click outside the
 * frame doesn't close it, so a stray click can't throw away what's in the layer.
 */
export function useOutsideClickLayer(open: boolean): void {
	useLayerHold(open, 'outsideClick');
}
