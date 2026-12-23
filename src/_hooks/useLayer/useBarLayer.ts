'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { useLayerList } from './useLayerList';

/**
 * The highest open layer with a place for the snackbar, or null when none has
 * one, so the bar goes on the page. `barLayerId` is for rendering.
 * `getBarLayerId` is for code that runs after a commit, when a layer may have
 * left the list without `barLayerId` having rendered yet.
 */
export function useBarLayer() {
	const list = useLayerList();
	const getBarLayerId = useCallback(
		() => list.getState().layers.findLast((open) => open.showsBar)?.id ?? null,
		[list],
	);
	const barLayerId = useSyncExternalStore(
		list.subscribe,
		getBarLayerId,
		getBarLayerId,
	);

	return { barLayerId, getBarLayerId };
}
