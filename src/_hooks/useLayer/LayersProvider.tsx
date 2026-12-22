'use client';

import { type ReactNode, useState } from 'react';

import { useWindowEvent } from '@mantine/hooks';

import { createLayerList } from './createLayerList';
import { isEscapePress } from './isEscapePress';
import { LayersContext } from './LayersContext';

// Mantine marks an element whose Esc closes something of Mantine's own, such as an open combobox's input.
const isMantinesOwnEscape = (event: KeyboardEvent) =>
	event.target instanceof Element &&
	event.target.getAttribute('data-mantine-stop-propagation') === 'true';

/**
 * Holds the app's one list of open layers, and decides who gets each Esc and
 * outside click from it.
 */
export function LayersProvider({ children }: { children: ReactNode }) {
	const [list] = useState(createLayerList);

	// In the capture phase, so the list decides before any element's own handler runs.
	useWindowEvent(
		'keydown',
		(event) => {
			if (isEscapePress(event) && !isMantinesOwnEscape(event)) {
				list.pressEscape();
			}
		},
		{ capture: true },
	);
	useWindowEvent('pointerdown', list.pointerDown);
	useWindowEvent('pointerup', list.pointerUp);
	// The window hears the click after a modal's backdrop does.
	useWindowEvent('click', list.click);

	return (
		<LayersContext.Provider value={list}>{children}</LayersContext.Provider>
	);
}
