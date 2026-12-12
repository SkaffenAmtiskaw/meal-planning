export type UseHoldTopItemOptions = {
	// The gap, in px, left above an item at the top. 0 by default.
	offset?: number;
};

// Scrolls the item that was at the top back to where it sat. Nothing scrolls if it has left the region.
export type PutBackTopItem = () => void;

/**
 * Notes which item is at the top and how far from it, to call before a change
 * that adds items above it. Returns the function that puts it back once the
 * change is drawn.
 */
export type HoldTopItem = () => PutBackTopItem;
