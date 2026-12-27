import type { RefObject } from 'react';

// Something that pops up over the page, which the jump key can go to.
export type JumpPlace = {
	// The layer it's drawn in, or null for one drawn on the page.
	layerId: string | null;
	// The box around its controls.
	boxRef: RefObject<HTMLElement | null>;
};

export type JumpKeyContextValue = {
	// Adds a place and returns the function that removes it.
	addPlace: (place: JumpPlace) => () => void;
};
