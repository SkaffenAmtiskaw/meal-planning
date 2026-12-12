'use client';

import {
	type RefObject,
	useCallback,
	useEffect,
	useEffectEvent,
	useRef,
} from 'react';

import { findTopmostItem } from '@/_utils/findTopmostItem';

import type { TopmostItem, UseTopmostItemOptions } from './types';

// How long scrolling has to stop, in ms, before the topmost item is reported.
const PAUSE_MS = 150;

/**
 * Reports which of a scroll region's keyed items is at the top, each time
 * scrolling pauses on a new one. Waiting for the pause keeps a long scroll
 * from reporting every item it passes.
 */
export function useTopmostItem<K>(
	regionRef: RefObject<HTMLElement | null>,
	items: RefObject<ReadonlyMap<K, HTMLElement>>,
	{ offset = 0, onChange }: UseTopmostItemOptions<K>,
): TopmostItem {
	const report = useEffectEvent((key: K) => onChange(key));
	// Shared by scrolling and recheck, so neither reports an item the other just did.
	const reported = useRef<K | undefined>(undefined);

	const recheck = useCallback((): void => {
		const region = regionRef.current;
		if (!region) return;
		const topmost = findTopmostItem(items.current, region, offset)?.key;
		if (topmost === undefined || topmost === reported.current) return;
		reported.current = topmost;
		report(topmost);
	}, [items, offset, regionRef]);

	useEffect(() => {
		const region = regionRef.current;
		if (!region) return;
		let timer: ReturnType<typeof setTimeout> | undefined;

		const handleScroll = () => {
			clearTimeout(timer);
			timer = setTimeout(recheck, PAUSE_MS);
		};

		region.addEventListener('scroll', handleScroll, { passive: true });
		return () => {
			region.removeEventListener('scroll', handleScroll);
			clearTimeout(timer);
		};
	}, [recheck, regionRef]);

	return { recheck };
}
