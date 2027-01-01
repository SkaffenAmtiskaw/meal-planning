'use client';

import { useCallback } from 'react';

import { findBarLayer } from './findBarLayer';
import { useLayerList } from './useLayerList';

/**
 * Gives a function that says whether a layer covers the page now, for code
 * that finishes later, such as a save that mustn't move the page behind a
 * layer opened since. A layer that covers the page is one with a place for the
 * snackbar, such as a modal or a phone sheet, so a dropdown doesn't count. It
 * never redraws its caller as layers open and close, so don't call the
 * function to decide what to draw.
 */
export function usePageCoverCheck(): () => boolean {
	const list = useLayerList();

	return useCallback(() => findBarLayer(list) !== null, [list]);
}
