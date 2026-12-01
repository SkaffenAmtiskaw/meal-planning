'use client';

import { useCallback, useRef, useState } from 'react';

import { useWindowEvent } from '@mantine/hooks';

import { isEscapePress } from './isEscapePress';
import type { CloseLayer, HoldLayer, Layer, RegisterLayer } from './types';

const isCloseLayer = (layer: Layer): layer is CloseLayer =>
	layer.hold === 'close';

const isEscapeLayer = (layer: Layer): layer is HoldLayer =>
	layer.hold === 'escape';

/**
 * For a modal frame: keeps the layers open inside it in the order they
 * opened. While any layer holds one of the frame's own closes, that close is
 * off, and one Esc goes only to the newest layer that holds Esc. The frame's
 * close goes to the newest close layer, or to `onClose` while there's none.
 */
export function useModalLayers(onClose: () => void): {
	rootProps: {
		closeOnEscape: boolean;
		closeOnClickOutside: boolean;
		onClose: () => void;
	};
	register: RegisterLayer;
} {
	const [layers, setLayers] = useState<Layer[]>([]);
	/**
	 * A layer such as a Mantine popover closes when the button goes down, before the click reaches the modal's
	 * backdrop, so its hold on the outside-click close lasts until that click lands.
	 */
	const [holdingUntilClick, setHoldingUntilClick] = useState(false);
	const pressing = useRef(false);

	const register = useCallback<RegisterLayer>((layer) => {
		setLayers((current) => [...current, layer]);
		return () => {
			setLayers((current) => current.filter((open) => open !== layer));
			if (layer.hold === 'outsideClick' && pressing.current) {
				setHoldingUntilClick(true);
			}
		};
	}, []);

	useWindowEvent('pointerdown', () => {
		pressing.current = true;
		// A press that ended without a click, such as a drag, leaves nothing to wait for.
		setHoldingUntilClick(false);
	});
	useWindowEvent('pointerup', () => {
		pressing.current = false;
	});
	// The window hears the click after the modal's backdrop does.
	useWindowEvent('click', () => setHoldingUntilClick(false));

	const escapeLayers = layers.filter(isEscapeLayer);
	const closeLayer = layers.filter(isCloseLayer).at(-1);

	useWindowEvent('keydown', (event) => {
		if (isEscapePress(event)) {
			escapeLayers.at(-1)?.onEscape?.();
		}
	});

	return {
		rootProps: {
			closeOnEscape: escapeLayers.length === 0,
			closeOnClickOutside:
				!holdingUntilClick &&
				!layers.some((layer) => layer.hold === 'outsideClick'),
			onClose: closeLayer?.onClose ?? onClose,
		},
		register,
	};
}
