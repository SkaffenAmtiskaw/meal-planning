'use client';

import { type ReactNode, useCallback, useMemo, useRef } from 'react';

import { useWindowEvent } from '@mantine/hooks';

import { useTopLayer } from '@/_hooks/useLayer';
import { findResumeControl } from '@/_utils/findResumeControl';

import { JUMP_KEY } from './_constants';
import { JumpKeyContext } from './JumpKeyContext';
import type { JumpPlace } from './types';

// With Ctrl, Alt or Cmd held, F6 is one of the browser's or the system's own shortcuts.
const isJumpKeyPress = (event: KeyboardEvent) =>
	event.key === JUMP_KEY && !event.ctrlKey && !event.altKey && !event.metaKey;

/**
 * Runs the app's one jump key. F6 goes from the user's spot on the page to each
 * place that has popped up over it, then back to that spot, and Shift+F6 goes
 * the other way round. With nowhere to go, the browser keeps the key.
 */
export function JumpKeyProvider({ children }: { children: ReactNode }) {
	const getTopLayer = useTopLayer();
	const placesRef = useRef<readonly JumpPlace[]>([]);
	// What had focus before it moved into a place.
	const spotRef = useRef<HTMLElement | null>(null);

	const addPlace = useCallback((place: JumpPlace) => {
		placesRef.current = [...placesRef.current, place];
		return () => {
			placesRef.current = placesRef.current.filter((added) => added !== place);
		};
	}, []);

	const isInPlace = (element: EventTarget | null) =>
		element instanceof HTMLElement &&
		placesRef.current.some(({ boxRef }) => boxRef.current?.contains(element));

	// As focus moves rather than at the key press, so F6 also goes back for someone who reached a place with Tab.
	useWindowEvent('focusin', ({ target, relatedTarget }) => {
		// Nothing had focus before if the focused element had just left the page, so the spot stays as it was.
		if (
			relatedTarget instanceof HTMLElement &&
			isInPlace(target) &&
			!isInPlace(relatedTarget)
		) {
			spotRef.current = relatedTarget;
		}
	});

	useWindowEvent('keydown', (event) => {
		if (!isJumpKeyPress(event)) {
			return;
		}
		// Focus stays inside the top layer until it closes, even where a place shows behind it.
		const topLayerId = getTopLayer()?.id ?? null;
		const boxes = placesRef.current
			.filter(({ layerId }) => layerId === topLayerId)
			.map(({ boxRef }) => boxRef.current)
			.filter((box) => box !== null);

		const stops = boxes.map((box) => findResumeControl(box, null));
		const current = boxes.findIndex((box) =>
			box.contains(document.activeElement),
		);
		// Outside every place, the user is already at their spot.
		if (current !== -1 && spotRef.current?.isConnected) {
			stops.push(spotRef.current);
		}

		const next = event.shiftKey
			? stops.at(Math.max(current, 0) - 1)
			: stops[(current + 1) % stops.length];
		if (!next || next === stops[current]) {
			return;
		}
		event.preventDefault();
		next.focus();
	});

	const value = useMemo(() => ({ addPlace }), [addPlace]);

	return (
		<JumpKeyContext.Provider value={value}>{children}</JumpKeyContext.Provider>
	);
}
