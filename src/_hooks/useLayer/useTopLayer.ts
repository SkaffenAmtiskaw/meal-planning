'use client';

import { useCallback } from 'react';

import { useLayerList } from './useLayerList';
import type { OpenLayer } from './types';

/**
 * Gives a function that returns the top open layer of any kind now, or null
 * with none open, for code that acts on whatever the user is in, such as a key
 * press. It counts a picker or a dropdown, which `useBarLayer` passes over. It
 * never redraws its caller as layers open and close, so don't call the
 * function to decide what to draw.
 */
export function useTopLayer(): () => OpenLayer | null {
	const list = useLayerList();

	return useCallback(() => list.getState().layers.at(-1) ?? null, [list]);
}
