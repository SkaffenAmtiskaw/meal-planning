'use client';

import { type RefObject, useEffect, useEffectEvent } from 'react';

import { distanceFromTop } from '@/_utils/distanceFromTop';

import type { UseTopmostItemOptions } from './types';

// How long scrolling has to stop, in ms, before the topmost item is reported.
const PAUSE_MS = 150;
/**
 * Browsers round a scroll position to a whole pixel, so an item scrolled to the
 * top can sit up to a pixel below the offset and still be the one at the top.
 */
const ROUNDING_PX = 1;

/**
 * Reports which of a scroll region's keyed items is at the top, each time
 * scrolling pauses on a new one. Waiting for the pause keeps a long scroll
 * from reporting every item it passes.
 */
export function useTopmostItem<K>(
	regionRef: RefObject<HTMLElement | null>,
	items: RefObject<ReadonlyMap<K, HTMLElement>>,
	{ offset = 0, onChange }: UseTopmostItemOptions<K>,
): void {
	const report = useEffectEvent((key: K) => onChange(key));

	useEffect(() => {
		const region = regionRef.current;
		if (!region) return;
		let reported: K | undefined;
		let timer: ReturnType<typeof setTimeout> | undefined;

		/**
		 * The last item at or above the top, or the item nearest the top when
		 * every item is below it.
		 */
		const findTopmost = (): K | undefined => {
			let lastAtTop: { key: K; distance: number } | undefined;
			let nearestBelow: { key: K; distance: number } | undefined;
			for (const [key, item] of items.current) {
				const distance = distanceFromTop(item, region, offset);
				if (distance < ROUNDING_PX) {
					if (!lastAtTop || distance > lastAtTop.distance) {
						lastAtTop = { key, distance };
					}
				} else if (!nearestBelow || distance < nearestBelow.distance) {
					nearestBelow = { key, distance };
				}
			}
			return (lastAtTop ?? nearestBelow)?.key;
		};

		const handleScroll = () => {
			clearTimeout(timer);
			timer = setTimeout(() => {
				const topmost = findTopmost();
				if (topmost === undefined || topmost === reported) return;
				reported = topmost;
				report(topmost);
			}, PAUSE_MS);
		};

		region.addEventListener('scroll', handleScroll, { passive: true });
		return () => {
			region.removeEventListener('scroll', handleScroll);
			clearTimeout(timer);
		};
	}, [items, offset, regionRef]);
}
