'use client';

import { useContext, useEffect, useRef } from 'react';

import { ModalLayersContext } from './ModalLayersContext';
import type { LayerHold } from './types';

// Outside a modal frame there's nothing to hold, so it does nothing and returns false.
export function useLayerHold(
	open: boolean,
	hold: LayerHold,
	onEscape?: () => void,
): boolean {
	const register = useContext(ModalLayersContext);
	// Read when Esc comes, so a new handler each render keeps the layer's place in the order.
	const onEscapeRef = useRef(onEscape);
	onEscapeRef.current = onEscape;

	useEffect(() => {
		if (!open || !register) {
			return;
		}
		return register({ hold, onEscape: () => onEscapeRef.current?.() });
	}, [open, register, hold]);

	return register !== null;
}
