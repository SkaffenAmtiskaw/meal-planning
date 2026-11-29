'use client';

import { useContext, useId, useLayoutEffect } from 'react';

import { SnackbarSlotContext } from './SnackbarSlotContext';
import type { SnackbarProps } from './types';

/**
 * Makes the calling component a place the bar draws while it's mounted, as the
 * innermost one. Null outside a SnackbarProvider, where there's no bar to draw.
 */
export function useSnackbarSlot(): SnackbarProps | null {
	const context = useContext(SnackbarSlotContext);
	const id = useId();
	const register = context?.register;

	// Before paint, so the bar never draws a frame in the slot it's leaving.
	useLayoutEffect(() => register?.(id), [register, id]);

	return context?.slotProps(id) ?? null;
}
