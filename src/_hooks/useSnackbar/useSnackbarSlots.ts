'use client';

import { useCallback, useRef, useState } from 'react';

import type { SlotId } from './types';

// Where the bar draws while no slot is open.
export const PAGE_SLOT: SlotId = 'page';

/**
 * Keeps the open slots a bar can be drawn in, and which one is innermost.
 * `innermost` is for rendering. `getInnermost` is for code that runs after a
 * commit, when a slot may have closed without `innermost` having rendered yet.
 */
export const useSnackbarSlots = () => {
	const [slots, setSlots] = useState<SlotId[]>([]);
	const slotsRef = useRef<SlotId[]>([]);

	const register = useCallback((id: SlotId) => {
		slotsRef.current = [...slotsRef.current, id];
		setSlots(slotsRef.current);
		return () => {
			slotsRef.current = slotsRef.current.filter((slot) => slot !== id);
			setSlots(slotsRef.current);
		};
	}, []);

	const getInnermost = useCallback(
		() => slotsRef.current.at(-1) ?? PAGE_SLOT,
		[],
	);

	return { innermost: slots.at(-1) ?? PAGE_SLOT, getInnermost, register };
};
