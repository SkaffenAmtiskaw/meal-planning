'use client';

import {
	type ReactNode,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { Portal } from '@mantine/core';

import { Snackbar } from './Snackbar';
import { SnackbarContext } from './SnackbarContext';
import { SnackbarSlotContext } from './SnackbarSlotContext';
import { staysUntilClosed } from './staysUntilClosed';
import { useBarFocus } from './useBarFocus';
import { useBarPlacement } from './useBarPlacement';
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
	// The message whose button is working. Kept here because the bar is drawn afresh each time it moves, so it would forget.
	const [runningId, setRunningId] = useState<number>();
	const barFor = useBarPlacement(current);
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

	const close = () => {
		setCurrent(null);
		dismiss(current);
	};

	const pressButton = async () => {
		const pressedId = current?.id;
		setRunningId(pressedId);
		await press(current);
		// A newer message's button may be working by now.
		setRunningId((id) => (id === pressedId ? undefined : id));
	};

	useEffect(() => {
		if (current === null || staysUntilClosed(current)) {
			return;
		}
		const timer = setTimeout(() => setCurrent(null), DURATION_MS);
		return () => clearTimeout(timer);
	}, [current]);

	// The bar for one place it can draw: a layer's slot, or the page for null.
	const slotProps = (layerId: string | null): SnackbarProps => {
		const { shown, announce } = barFor(layerId);
		return {
			barRef: shown ? barRef : undefined,
			shown,
			announce,
			busy: shown !== null && shown.id === runningId,
			onPress: pressButton,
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
