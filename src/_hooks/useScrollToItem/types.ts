import type { RefCallback, RefObject } from 'react';

export type UseScrollToItemOptions = {
	// The gap, in px, left above an item scrolled to the top. 0 by default.
	offset?: number;
};

export type ScrollToItem<K> = {
	// The ref to attach to the item with this key. The same ref for a key on every render.
	itemRef: (key: K) => RefCallback<HTMLElement>;
	// Scrolls the item to the top, less the offset. Nothing scrolls if no item has that key.
	scrollTo: (key: K, behavior?: ScrollBehavior) => void;
	// Whether there's room below the item to scroll it to the top. False if no item has that key.
	canScrollTo: (key: K) => boolean;
	// The attached items' elements, by key.
	items: RefObject<ReadonlyMap<K, HTMLElement>>;
};
