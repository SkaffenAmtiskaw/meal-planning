import { distanceFromTop } from './distanceFromTop';

// The browser rounds a scroll position to a whole pixel, so the item before the one at the top can end up to a pixel past the offset.
const ROUNDING_PX = 1;

/**
 * Whether any part of an item shows in its scroll region, below the gap left
 * above an item at the top.
 */
export function isInView(
	item: HTMLElement,
	region: HTMLElement,
	offset: number,
): boolean {
	const { top, height } = item.getBoundingClientRect();
	const endsBelowGap =
		distanceFromTop(item, region, offset) + height >= ROUNDING_PX;
	return endsBelowGap && top < region.getBoundingClientRect().bottom;
}
