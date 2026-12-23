'use client';

import {
	type ReactNode,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { Portal } from '@mantine/core';

import { useBarLayer } from '@/_hooks/useLayer';
import { usePausableTimeout } from '@/_hooks/usePausableTimeout';

import { Snackbar } from './Snackbar';
import { SnackbarContext } from './SnackbarContext';
import { SnackbarSlotContext } from './SnackbarSlotContext';
import { useBarFocus } from './useBarFocus';
import type { ShownMessage, SnackbarMessage, SnackbarProps } from './types';

const DURATION_MS = 4000;

/**
 * Holds the bar's message and draws it in the highest open layer that has a
 * place for it, or at the bottom of the page when none does. Mount it above
 * anything that shows a message and then goes away, such as a modal, so the
 * bar outlives it.
 */
export function SnackbarProvider({ children }: { children: ReactNode }) {
	const [current, setCurrent] = useState<ShownMessage | null>(null);
	const { barLayerId, getBarLayer } = useBarLayer();
	const { barRef, press, handOver, dismiss } = useBarFocus();
	const lastIdRef = useRef(0);

	const show = useCallback(
		(message: SnackbarMessage) => {
			const { takeFocus } = handOver(message);
			lastIdRef.current += 1;
			setCurrent({ ...message, id: lastIdRef.current, takeFocus });
		},
		[handOver],
	);

	// Once the update that shows a message commits, so a modal that closes in the same update doesn't read it out as it goes.
	useLayoutEffect(() => {
		if (current && current.shownIn === undefined) {
			setCurrent({ ...current, shownIn: getBarLayer()?.id ?? null });
		}
	}, [current, getBarLayer]);

	const close = () => {
		setCurrent(null);
		dismiss(current);
	};

	const pause = usePausableTimeout(
		() => setCurrent(null),
		current === null || current.tone === 'failure'
			? null
			: (current.duration ?? DURATION_MS),
		current?.id,
	);

	// The bar for one place it can draw: a layer's slot, or the page for null.
	const slotProps = (layerId: string | null): SnackbarProps => {
		const isBarPlace = layerId === barLayerId;
		const shown = isBarPlace ? current : null;
		return {
			barRef: isBarPlace ? barRef : undefined,
			shown,
			// A message moved here from where it was read out draws outside the live regions, so it isn't read out twice.
			announce:
				shown !== null &&
				(shown.shownIn === undefined || shown.shownIn === layerId),
			pause,
			onPress: () => press(current),
			onDismiss: close,
		};
	};

	const value = useMemo(() => ({ show }), [show]);

	return (
		<SnackbarContext.Provider value={value}>
			<SnackbarSlotContext.Provider value={slotProps}>
				{children}
				<Portal>
					<Snackbar {...slotProps(null)} />
				</Portal>
			</SnackbarSlotContext.Provider>
		</SnackbarContext.Provider>
	);
}
