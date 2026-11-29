'use client';

import { useCallback, useState } from 'react';

import { useWindowEvent } from '@mantine/hooks';

import { isEscapePress } from './isEscapePress';
import type { Layer, RegisterLayer } from './types';

/**
 * For a modal frame: keeps the layers open inside it in the order they
 * opened. While any layer holds one of the frame's own closes, that close is
 * off, and one Esc goes only to the newest layer that holds Esc.
 */
export function useModalLayers(): {
	rootProps: { closeOnEscape: boolean; closeOnClickOutside: boolean };
	register: RegisterLayer;
} {
	const [layers, setLayers] = useState<Layer[]>([]);

	const register = useCallback<RegisterLayer>((layer) => {
		setLayers((current) => [...current, layer]);
		return () =>
			setLayers((current) => current.filter((open) => open !== layer));
	}, []);

	const escapeLayers = layers.filter((layer) => layer.hold === 'escape');

	useWindowEvent('keydown', (event) => {
		if (isEscapePress(event)) {
			escapeLayers.at(-1)?.onEscape?.();
		}
	});

	return {
		rootProps: {
			closeOnEscape: escapeLayers.length === 0,
			closeOnClickOutside: !layers.some(
				(layer) => layer.hold === 'outsideClick',
			),
		},
		register,
	};
}
