'use client';

import { useContext, useEffect, useRef } from 'react';

import { LayerContext } from './LayerContext';
import { useLayerList } from './useLayerList';
import type { Hold } from './types';

/**
 * Adds a hold to the list while `held`, for the layer the content is drawn in,
 * or for the page with no layer around it. `handler` is what Esc does to an
 * Esc hold, or the close a close override runs.
 */
export function useHold(
	held: boolean,
	kind: Hold['kind'],
	handler?: () => void,
): void {
	const list = useLayerList();
	const layerId = useContext(LayerContext)?.id ?? null;
	// Read when the hold acts, so a new handler each render keeps the hold's place in the list.
	const handlerRef = useRef(handler);
	handlerRef.current = handler;

	useEffect(() => {
		if (!held) {
			return;
		}
		const run = () => handlerRef.current?.();
		switch (kind) {
			case 'escape':
				return list.hold({ layerId, kind, onEscape: run });
			case 'close':
				return list.hold({ layerId, kind, onClose: run });
			case 'outsideClick':
				return list.hold({ layerId, kind });
		}
	}, [held, list, layerId, kind]);
}
