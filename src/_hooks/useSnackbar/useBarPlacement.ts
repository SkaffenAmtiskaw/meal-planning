'use client';

import { useLayoutEffect, useState } from 'react';

import { useBarLayer } from '@/_hooks/useLayer';

import type { ShownMessage, SnackbarProps } from './types';

// A place the bar can draw: a layer's id, or null for the page.
type Place = string | null;

/**
 * Decides where the bar draws: in the highest open layer that has a place for
 * it, or on the page when none does. Returns what to draw in a given place. A
 * message is read out only in the place it first showed, so one that moves
 * when a layer opens or closes isn't read out twice.
 */
export const useBarPlacement = (current: ShownMessage | null) => {
	const { barLayerId, getBarLayer } = useBarLayer();
	const [firstShown, setFirstShown] = useState<{
		messageId: number;
		place: Place;
	} | null>(null);
	// False until the render that first draws the message commits.
	const isPlaced = current !== null && firstShown?.messageId === current.id;

	// Once the update that shows a message commits, so a modal that closes in the same update doesn't read it out as it goes.
	useLayoutEffect(() => {
		if (current && !isPlaced) {
			setFirstShown({
				messageId: current.id,
				place: getBarLayer()?.id ?? null,
			});
		}
	}, [current, isPlaced, getBarLayer]);

	return (place: Place): Pick<SnackbarProps, 'shown' | 'announce'> => {
		const shown = place === barLayerId ? current : null;
		return {
			shown,
			announce: shown !== null && (!isPlaced || firstShown?.place === place),
		};
	};
};
