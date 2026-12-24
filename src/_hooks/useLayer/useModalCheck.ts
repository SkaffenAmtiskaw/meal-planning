'use client';

import { useCallback } from 'react';

import { findBarLayer } from './findBarLayer';
import { useLayerList } from './useLayerList';

/**
 * Gives a function that says whether a modal is open now, for code that
 * finishes later, such as a save that mustn't move the page behind a modal
 * opened since. A modal is any layer with a place for the snackbar, so a
 * picker or a dropdown doesn't count. It never redraws its caller as layers
 * open and close, so don't call the function to decide what to draw.
 */
export function useModalCheck(): () => boolean {
	const list = useLayerList();

	return useCallback(() => findBarLayer(list) !== null, [list]);
}
