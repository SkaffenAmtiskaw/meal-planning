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
	const { barLayerId, getBarLayerId } = useBarLayer();
	// Whether the bar's button was just pressed, so the next message knows to take focus over from it.
	const pressedRef = useRef(false);
	const lastIdRef = useRef(0);

	const show = useCallback((message: SnackbarMessage) => {
		const pressed = pressedRef.current;
		pressedRef.current = false;
		lastIdRef.current += 1;
		setCurrent({
			...message,
			id: lastIdRef.current,
			takeFocus: pressed && message.action !== undefined,
		});
		if (pressed && !message.action) {
			// The new message knows where things are now, such as the day an Undo put the meal back on.
			message.returnFocus?.();
		}
	}, []);

	// Once the update that shows a message commits, so a modal that closes in the same update doesn't read it out as it goes.
	useLayoutEffect(() => {
		if (current && current.shownIn === undefined) {
			setCurrent({ ...current, shownIn: getBarLayerId() });
		}
	}, [current, getBarLayerId]);

	const press = async () => {
		pressedRef.current = current !== null;
		await current?.action?.run();
	};

	const dismiss = () => {
		// The user has moved on, so a result that arrives later mustn't take focus.
		pressedRef.current = false;
		setCurrent(null);
		current?.onClose?.({ onPage: barLayerId === null });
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
		const shown = layerId === barLayerId ? current : null;
		return {
			shown,
			// A message moved here from where it was read out draws outside the live regions, so it isn't read out twice.
			announce:
				shown !== null &&
				(shown.shownIn === undefined || shown.shownIn === layerId),
			pause,
			onPress: press,
			onDismiss: dismiss,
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
