'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { useLayerList } from './useLayerList';

/**
 * The highest open layer with a place for the snackbar, or null when none has
 * one, so the bar goes on the page. `barLayerId` is for rendering.
 * `getBarLayer` is for code that runs after a commit, when a layer may have
 * left the list without `barLayerId` having rendered yet.
 */
export function useBarLayer() {
	const list = useLayerList();
	const getBarLayer = useCallback(
		() => list.getState().layers.findLast((open) => open.showsBar) ?? null,
		[list],
	);
	const getBarLayerId = () => getBarLayer()?.id ?? null;
	const barLayerId = useSyncExternalStore(
		list.subscribe,
		getBarLayerId,
		getBarLayerId,
	);

	return { barLayerId, getBarLayer };
}
