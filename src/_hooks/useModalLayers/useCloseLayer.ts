'use client';

import { useContext, useEffect, useRef } from 'react';

import { ModalLayersContext } from './ModalLayersContext';

/**
 * For content inside a modal frame that decides what closing means, such as a
 * form that asks before throwing away edits. While it's open, Esc and a click
 * outside run `onClose` instead of closing the frame. A layer that holds one of
 * those closes still takes it first. Outside a frame there's no close to take
 * over, so it does nothing.
 */
export function useCloseLayer(open: boolean, onClose: () => void): void {
	const register = useContext(ModalLayersContext);
	// Read when the close comes, so a new handler each render keeps the layer's place in the order.
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	useEffect(() => {
		if (!open || !register) {
			return;
		}
		return register({ hold: 'close', onClose: () => onCloseRef.current() });
	}, [open, register]);
}
