export type UseTopmostItemOptions<K> = {
	// The gap, in px, left above an item at the top. 0 by default.
	offset?: number;
	// Called with the topmost item's key each time scrolling pauses on a new one.
	onChange: (key: K) => void;
};
