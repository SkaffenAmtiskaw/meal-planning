'use client';

import { useCallback, useLayoutEffect, useRef } from 'react';

import { useBarLayer } from '@/_hooks/useLayer';

import { focusInLayer } from './focusInLayer';
import type { ShownMessage, SnackbarMessage } from './types';

/**
 * Decides where focus goes once one of the bar's buttons is pressed. Takes the
 * message the bar is drawing. `press` runs that message's action, `handOver`
 * takes the message that replaces it and says whether focus has to be placed
 * once that one is drawn, and `dismiss` is for ×. `barRef` goes on the bar
 * where it's showing, so focus kept in a layer passes over it.
 */
export const useBarFocus = (current: ShownMessage | null) => {
	const { getBarLayer } = useBarLayer();
	const barRef = useRef<HTMLDivElement>(null);
	// Whether the bar's button was just pressed, so the next message knows to take focus over from it.
	const pressedRef = useRef(false);

	// The page behind a layer that holds the bar can't take focus, so its focus step runs only with none open.
	const focusAfter = useCallback(
		(pageStep: (() => void) | undefined, origin: SnackbarMessage['origin']) => {
			// Read now, since a layer may have closed while the bar's action ran.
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

	/**
	 * Waits until the result is drawn, because an Undo can take the layer it was
	 * pressed in away with it, such as a sheet that belongs to a moved item.
	 * Before paint, so the user never sees the page between the change and where
	 * its focus step takes them.
	 */
	useLayoutEffect(() => {
		if (current?.takeFocus && !current.action) {
			focusAfter(current.returnFocus, current.origin);
		}
	}, [current, focusAfter]);

	const press = async () => {
		pressedRef.current = current !== null;
		await current?.action?.run();
	};

	const handOver = useCallback(
		(next: SnackbarMessage): { takeFocus: boolean } => {
			const pressed = pressedRef.current;
			pressedRef.current = false;
			if (pressed && !next.action && !getBarLayer()) {
				// With no layer to wait for, the page moves in the update that draws the message. In a later one, a screen reader would read the message out before the place focus goes to.
				next.returnFocus?.();
				return { takeFocus: false };
			}
			return { takeFocus: pressed };
		},
		[getBarLayer],
	);

	const dismiss = () => {
		// The user has moved on, so a result that arrives later mustn't take focus.
		pressedRef.current = false;
		focusAfter(current?.onClose, current?.origin);
	};

	return { barRef, press, handOver, dismiss };
};
