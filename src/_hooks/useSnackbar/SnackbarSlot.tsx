'use client';

import { type ReactElement, useContext } from 'react';

import { useLayerId } from '@/_hooks/useLayer';

import { Snackbar } from './Snackbar';
import { SnackbarSlotContext } from './SnackbarSlotContext';
import type { SnackbarPlacement } from './types';

/**
 * Where the bar draws while the layer this is in is the highest one with a
 * place for it. That layer passes `showsBar` to `useLayer` and attaches
 * `boxRef` to the box this is in, so the bar can keep focus there. A layer
 * whose box moves as it opens, such as a sheet that slides up, passes
 * `placement="in-flow"`. Draws nothing outside a SnackbarProvider, where
 * there's no bar.
 */
export function SnackbarSlot({
	placement,
}: {
	placement?: SnackbarPlacement;
}): ReactElement | null {
	const slotProps = useContext(SnackbarSlotContext);
	const layerId = useLayerId();

	return (
		slotProps && <Snackbar {...slotProps(layerId)} placement={placement} />
	);
}
