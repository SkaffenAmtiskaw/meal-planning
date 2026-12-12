import type { RefObject } from 'react';

export type UseOnVisibleOptions = {
	// The scroll region the element is watched against.
	rootRef: RefObject<HTMLElement | null>;
	// How far past the region's edges the element counts as visible, as a CSS margin, such as '100%' for a screen. None by default.
	margin?: string;
};
