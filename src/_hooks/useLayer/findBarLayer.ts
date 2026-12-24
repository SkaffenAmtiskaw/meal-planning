import type { LayerList, OpenLayer } from './types';

/**
 * The highest open layer with a place for the snackbar, or null when none has
 * one. Whatever depends on it asks here, so where the bar shows and whether
 * the page can take focus never disagree.
 */
export const findBarLayer = (list: LayerList): OpenLayer | null =>
	list.getState().layers.findLast((open) => open.showsBar) ?? null;
