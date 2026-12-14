/**
 * Focuses the first element in the region that the selector matches, and
 * reports whether there was one. With `preventScroll`, the browser leaves the
 * region's scroll position as it is.
 */
export const focusInRegion = (
	region: HTMLElement | null,
	selector: string,
	{ preventScroll = false }: { preventScroll?: boolean } = {},
): boolean => {
	const target = region?.querySelector<HTMLElement>(selector);
	target?.focus({ preventScroll });
	return Boolean(target);
};
