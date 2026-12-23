'use client';

import { useContext } from 'react';

import { LayersContext } from './LayersContext';
import type { LayerList } from './types';

export function useLayerList(): LayerList {
	const list = useContext(LayersContext);
	if (!list) {
		throw new Error('useLayerList must be used inside LayersProvider');
	}
	return list;
}
