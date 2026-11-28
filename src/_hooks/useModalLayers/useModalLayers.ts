'use client';

import { useCallback, useState } from 'react';

import type { LayerHold, RegisterLayer } from './types';

/**
 * For a modal frame: counts the layers open inside it that hold off one of
 * the frame's own closes. While any layer holds a close, that close is off.
 */
export function useModalLayers(): {
	rootProps: { closeOnEscape: boolean; closeOnClickOutside: boolean };
	register: RegisterLayer;
} {
	const [counts, setCounts] = useState<Record<LayerHold, number>>({
		escape: 0,
		outsideClick: 0,
	});

	const register = useCallback<RegisterLayer>((hold) => {
		setCounts((current) => ({ ...current, [hold]: current[hold] + 1 }));
		return () =>
			setCounts((current) => ({ ...current, [hold]: current[hold] - 1 }));
	}, []);

	return {
		rootProps: {
			closeOnEscape: counts.escape === 0,
			closeOnClickOutside: counts.outsideClick === 0,
		},
		register,
	};
}
