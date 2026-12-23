'use client';

import { type ReactElement, useContext } from 'react';

import { useLayerId } from '@/_hooks/useLayer';

import { Snackbar } from './Snackbar';
import { SnackbarSlotContext } from './SnackbarSlotContext';

/**
 * Where the bar draws while the layer this is in is the highest one with a
 * place for it. That layer passes `showsBar` to `useLayer` and attaches
 * `boxRef` to the box this is in, so the bar can keep focus there. Draws
 * nothing outside a SnackbarProvider, where there's no bar.
 */
export function SnackbarSlot(): ReactElement | null {
	const slotProps = useContext(SnackbarSlotContext);
	const layerId = useLayerId();

	return slotProps && <Snackbar {...slotProps(layerId)} />;
}
