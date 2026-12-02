'use client';

import { useContext, useEffect, useRef } from 'react';

import { ModalLayersContext } from './ModalLayersContext';
import type { Layer } from './types';

/**
 * Registers a layer with the modal frame while it's open. `handler` is what Esc
 * does to an Esc hold, or the close a close layer takes over. Outside a modal
 * frame there's nothing to hold, so it does nothing and returns false.
 */
export function useLayerHold(
	open: boolean,
	hold: Layer['hold'],
	handler?: () => void,
): boolean {
	const register = useContext(ModalLayersContext);
	// Read when the layer acts, so a new handler each render keeps the layer's place in the order.
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		if (!open || !register) {
			return;
		}
		const run = () => handlerRef.current?.();
		return register(
			hold === 'close' ? { hold, onClose: run } : { hold, onEscape: run },
		);
	}, [open, register, hold]);

	return register !== null;
}
