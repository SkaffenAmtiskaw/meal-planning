import { SCROLL_ROUNDING_PX } from './_constants';
import { distanceFromTop } from './distanceFromTop';

/**
 * Which of a scroll region's keyed items is at the top, and how far it sits
 * from it: the last item at or above the top, or the item nearest the top when
 * every item is below it. Undefined when there are no items.
 */
export function findTopmostItem<K>(
	items: ReadonlyMap<K, HTMLElement>,
	region: HTMLElement,
	offset: number,
): { key: K; distance: number } | undefined {
	let lastAtTop: { key: K; distance: number } | undefined;
	let nearestBelow: { key: K; distance: number } | undefined;
	for (const [key, item] of items) {
		const distance = distanceFromTop(item, region, offset);
		// An item scrolled to the top can sit up to the rounding below the offset and still be the one at the top.
		if (distance < SCROLL_ROUNDING_PX) {
			if (!lastAtTop || distance > lastAtTop.distance) {
				lastAtTop = { key, distance };
			}
		} else if (!nearestBelow || distance < nearestBelow.distance) {
			nearestBelow = { key, distance };
		}
	}
	return lastAtTop ?? nearestBelow;
}
