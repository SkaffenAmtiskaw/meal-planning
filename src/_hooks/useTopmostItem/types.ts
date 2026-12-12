export type UseTopmostItemOptions<K> = {
	// The gap, in px, left above an item at the top. 0 by default.
	offset?: number;
	// Called with the topmost item's key each time scrolling pauses on a new one.
	onChange: (key: K) => void;
};

export type TopmostItem = {
	/**
	 * Finds the topmost item now and reports it if it's new. A jump that lands
	 * on the same scroll position fires no scroll, so only a recheck finds the
	 * item it brought to the top.
	 */
	recheck: () => void;
};
