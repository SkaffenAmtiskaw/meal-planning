'use client';

import { useContext, useEffect } from 'react';

import { ModalLayersContext } from './ModalLayersContext';
import type { LayerHold } from './types';

// Outside a modal frame there's nothing to hold, so it does nothing.
export function useLayerHold(open: boolean, hold: LayerHold): void {
	const register = useContext(ModalLayersContext);

	useEffect(() => {
		if (!open || !register) {
			return;
		}
		return register(hold);
	}, [open, register, hold]);
}
