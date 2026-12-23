'use client';

import { useCallback, useRef } from 'react';

import { useBarLayer } from '@/_hooks/useLayer';

import { focusInLayer } from './focusInLayer';
import type { SnackbarMessage } from './types';

/**
 * Decides where focus goes once one of the bar's buttons is pressed. `press`
 * runs the bar's action, `handOver` takes the message that replaces a bar, and
 * `dismiss` is for ×. Each takes the message it's about, because the bar's
 * owner holds which one is showing. `barRef` goes on the bar where it's
 * showing, so focus kept in a modal passes over it.
 */
export const useBarFocus = () => {
	const { getBarLayer } = useBarLayer();
	const barRef = useRef<HTMLDivElement>(null);
	// Whether the bar's button was just pressed, so the next message knows to take focus over from it.
	const pressedRef = useRef(false);

	// The page behind an open modal can't take focus, so its focus step runs only with none open.
	const focusAfter = useCallback(
		(pageStep: (() => void) | undefined, origin: SnackbarMessage['origin']) => {
			// Read now, since a modal may have closed while the bar's action ran.
			const layer = getBarLayer();
			if (layer) {
				focusInLayer(
					layer.boxRef.current,
					origin?.current ?? null,
					barRef.current,
				);
			} else {
				pageStep?.();
			}
		},
		[getBarLayer],
	);

	const press = async (current: SnackbarMessage | null) => {
		pressedRef.current = current !== null;
		await current?.action?.run();
	};

	// `takeFocus` is whether the new message's own button takes focus.
	const handOver = useCallback(
		(next: SnackbarMessage): { takeFocus: boolean } => {
			const pressed = pressedRef.current;
			pressedRef.current = false;
			if (pressed && !next.action) {
				// The new message knows where things are now, such as the day an Undo put the meal back on.
				focusAfter(next.returnFocus, next.origin);
			}
			return { takeFocus: pressed && next.action !== undefined };
		},
		[focusAfter],
	);

	const dismiss = (current: SnackbarMessage | null) => {
		// The user has moved on, so a result that arrives later mustn't take focus.
		pressedRef.current = false;
		focusAfter(current?.onClose, current?.origin);
	};

	return { barRef, press, handOver, dismiss };
};
