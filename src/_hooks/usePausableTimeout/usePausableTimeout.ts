'use client';

import { type FocusEvent, useEffect, useRef, useState } from 'react';

export interface PauseHandlers {
	onPointerEnter: () => void;
	onPointerLeave: () => void;
	onFocus: () => void;
	onBlur: (event: FocusEvent<HTMLElement>) => void;
}

const outside = () => ({ pointer: false, focus: false });

/**
 * Calls `onTimeout` once `duration` ms pass with the pointer and focus outside
 * the element its handlers are spread on. Entering pauses it, and leaving
 * starts the full duration again. A null duration never times out, and a new
 * `key` starts it over.
 */
export function usePausableTimeout(
	onTimeout: () => void,
	duration: number | null,
	key: unknown,
): PauseHandlers {
	// Each change is a new object, so the timer starts its full duration again.
	const [inside, setInside] = useState(outside);
	const [timedKey, setTimedKey] = useState(key);
	const onTimeoutRef = useRef(onTimeout);
	onTimeoutRef.current = onTimeout;

	// A new key means a new element, and one removed with focus or the pointer on it sends no blur or leave.
	if (key !== timedKey) {
		setTimedKey(key);
		setInside(outside());
	}

	useEffect(() => {
		if (duration === null || inside.pointer || inside.focus) {
			return;
		}
		const timer = setTimeout(() => onTimeoutRef.current(), duration);
		return () => clearTimeout(timer);
	}, [duration, inside]);

	return {
		onPointerEnter: () =>
			setInside((current) => ({ ...current, pointer: true })),
		onPointerLeave: () =>
			setInside((current) => ({ ...current, pointer: false })),
		onFocus: () => setInside((current) => ({ ...current, focus: true })),
		onBlur: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) {
				setInside((current) => ({ ...current, focus: false }));
			}
		},
	};
}
