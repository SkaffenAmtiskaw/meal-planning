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

import { usePausableTimeout } from '@/_hooks/usePausableTimeout';

import { Snackbar } from './Snackbar';
import { SnackbarContext } from './SnackbarContext';
import { SnackbarSlotContext } from './SnackbarSlotContext';
import type {
	ShownMessage,
	SlotId,
	SnackbarMessage,
	SnackbarProps,
} from './types';

const DURATION_MS = 4000;
const PAGE_SLOT: SlotId = 'page';

/**
 * Holds the bar's message and draws it in the innermost open slot, or at the
 * bottom of the page when no slot is open. Mount it above anything that shows
 * a message and then goes away, such as a modal, so the bar outlives it.
 */
export function SnackbarProvider({ children }: { children: ReactNode }) {
	const [current, setCurrent] = useState<ShownMessage | null>(null);
	const [slots, setSlots] = useState<SlotId[]>([]);
	// Read after a commit, before the state a slot's removal set has rendered.
	const slotsRef = useRef<SlotId[]>([]);
	// The message whose button was just pressed, so the next message knows to take focus over from it.
	const pressedRef = useRef<SnackbarMessage | null>(null);
	const lastIdRef = useRef(0);
	const innermost = slots.at(-1) ?? PAGE_SLOT;

	const show = useCallback((message: SnackbarMessage) => {
		const pressed = pressedRef.current;
		pressedRef.current = null;
		lastIdRef.current += 1;
		setCurrent({
			...message,
			id: lastIdRef.current,
			takeFocus: pressed !== null && message.action !== undefined,
		});
		if (pressed && !message.action) {
			// The new message knows where things are now, such as the day an Undo put the meal back on.
			(message.returnFocus ?? pressed.returnFocus)?.();
		}
	}, []);

	// Once the update that shows a message commits, so a modal that closes in the same update doesn't read it out as it goes.
	useLayoutEffect(() => {
		if (current && current.shownIn === undefined) {
			setCurrent({ ...current, shownIn: slotsRef.current.at(-1) ?? PAGE_SLOT });
		}
	}, [current]);

	const register = useCallback((id: SlotId) => {
		slotsRef.current = [...slotsRef.current, id];
		setSlots(slotsRef.current);
		return () => {
			slotsRef.current = slotsRef.current.filter((slot) => slot !== id);
			setSlots(slotsRef.current);
		};
	}, []);

	const press = async () => {
		pressedRef.current = current;
		await current?.action?.run();
	};

	const dismiss = () => {
		// The user has moved on, so a result that arrives later mustn't take focus.
		pressedRef.current = null;
		current?.returnFocus?.();
		setCurrent(null);
	};

	const pause = usePausableTimeout(
		() => setCurrent(null),
		current === null || current.tone === 'failure'
			? null
			: (current.duration ?? DURATION_MS),
		current?.id,
	);

	const slotProps = (id: SlotId): SnackbarProps => {
		const shown = id === innermost ? current : null;
		return {
			shown,
			// A message moved here from the slot that read it out draws outside the live regions, so it isn't read out twice.
			announce: shown !== null && (shown.shownIn ?? id) === id,
			pause,
			onPress: press,
			onDismiss: dismiss,
		};
	};

	const value = useMemo(() => ({ show }), [show]);

	return (
		<SnackbarContext.Provider value={value}>
			<SnackbarSlotContext.Provider value={{ register, slotProps }}>
				{children}
				<Portal>
					<Snackbar {...slotProps(PAGE_SLOT)} />
				</Portal>
			</SnackbarSlotContext.Provider>
		</SnackbarContext.Provider>
	);
}
