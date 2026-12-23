'use client';

import { useCallback, useRef } from 'react';

import { useBarLayer } from '@/_hooks/useLayer';

import type { SnackbarMessage } from './types';

/**
 * Decides where focus goes once one of the bar's buttons is pressed. `press`
 * runs the bar's action, `handOver` takes the message that replaces a bar, and
 * `dismiss` is for ×. Each takes the message it's about, because the bar's
 * owner holds which one is showing.
 */
export const useBarFocus = () => {
	const { getBarLayerId } = useBarLayer();
	// Whether the bar's button was just pressed, so the next message knows to take focus over from it.
	const pressedRef = useRef(false);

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
				next.returnFocus?.();
			}
			return { takeFocus: pressed && next.action !== undefined };
		},
		[],
	);

	const dismiss = (current: SnackbarMessage | null) => {
		// The user has moved on, so a result that arrives later mustn't take focus.
		pressedRef.current = false;
		current?.onClose?.({ onPage: getBarLayerId() === null });
	};

	return { press, handOver, dismiss };
};
