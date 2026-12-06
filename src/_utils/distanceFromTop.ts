/**
 * How far an item sits below a scroll region's top edge, less the gap left
 * above an item at the top. Zero for an item exactly at the top, and negative
 * for one above it.
 */
export function distanceFromTop(
	item: HTMLElement,
	region: HTMLElement,
	offset: number,
): number {
	return (
		item.getBoundingClientRect().top -
		region.getBoundingClientRect().top -
		offset
	);
}
