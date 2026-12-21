import { SCROLL_ROUNDING_PX } from './_constants';
import { distanceFromTop } from './distanceFromTop';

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
	// The item before the one at the top can end up to the rounding past the offset.
	const endsBelowGap =
		distanceFromTop(item, region, offset) + height >= SCROLL_ROUNDING_PX;
	return endsBelowGap && top < region.getBoundingClientRect().bottom;
}
