'use client';

import { useContext } from 'react';

import { LayerContext } from './LayerContext';

// The id of the layer the content is drawn in, or null for content on the page.
export function useLayerId(): string | null {
	return useContext(LayerContext)?.id ?? null;
}
