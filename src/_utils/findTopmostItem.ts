import { distanceFromTop } from './distanceFromTop';

/**
 * Browsers round a scroll position to a whole pixel, so an item scrolled to the
 * top can sit up to a pixel below the offset and still be the one at the top.
 */
const ROUNDING_PX = 1;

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
		if (distance < ROUNDING_PX) {
			if (!lastAtTop || distance > lastAtTop.distance) {
				lastAtTop = { key, distance };
			}
		} else if (!nearestBelow || distance < nearestBelow.distance) {
			nearestBelow = { key, distance };
		}
	}
	return lastAtTop ?? nearestBelow;
}
