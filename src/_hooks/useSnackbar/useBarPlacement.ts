'use client';

import { useLayoutEffect, useState } from 'react';

import { useBarLayer } from '@/_hooks/useLayer';

import type { ShownMessage, SnackbarProps } from './types';

// A place the bar can draw: a layer's id, or null for the page.
type Place = string | null;

/**
 * Decides where the bar draws: in the highest open layer that has a place for
 * it, or on the page when none does. Returns what to draw in a given place. A
 * message is read out only in the place it first showed, and only until it
 * leaves there, so one that moves as layers open and close is read out once.
 */
export const useBarPlacement = (current: ShownMessage | null) => {
	const { barLayerId, getBarLayer } = useBarLayer();
	const [readOut, setReadOut] = useState<{
		messageId: number;
		// Where the message first showed, or undefined once it has left there.
		place: Place | undefined;
	} | null>(null);
	// False until the render that first draws the message commits.
	const isPlaced = current !== null && readOut?.messageId === current.id;

	/**
	 * Once the update that shows a message commits, so a modal that closes in the
	 * same update doesn't read it out as it goes. Runs after every render, so it
	 * sees each move.
	 */
	useLayoutEffect(() => {
		if (!current) {
			return;
		}
		const place = getBarLayer()?.id ?? null;
		if (!isPlaced) {
			setReadOut({ messageId: current.id, place });
		} else if (readOut.place !== undefined && readOut.place !== place) {
			setReadOut({ messageId: current.id, place: undefined });
		}
	});

	return (place: Place): Pick<SnackbarProps, 'shown' | 'announce'> => {
		const shown = place === barLayerId ? current : null;
		return {
			shown,
			announce: shown !== null && (!isPlaced || readOut.place === place),
		};
	};
};
