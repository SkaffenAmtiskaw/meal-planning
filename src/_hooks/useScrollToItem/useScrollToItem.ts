'use client';

import { type RefCallback, type RefObject, useCallback, useRef } from 'react';

import { distanceFromTop } from '@/_utils/distanceFromTop';

import type { ScrollToItem, UseScrollToItemOptions } from './types';

/**
 * Keeps track of keyed items in a scroll region, and scrolls one to the top.
 * It shares the items it keeps, so code that measures them reads the same
 * elements.
 */
export function useScrollToItem<K>(
	regionRef: RefObject<HTMLElement | null>,
	{ offset = 0 }: UseScrollToItemOptions = {},
): ScrollToItem<K> {
	const items = useRef(new Map<K, HTMLElement>());
	const refs = useRef(new Map<K, RefCallback<HTMLElement>>());

	const itemRef = useCallback((key: K): RefCallback<HTMLElement> => {
		const cached = refs.current.get(key);
		if (cached) return cached;
		const ref: RefCallback<HTMLElement> = (node) => {
			if (!node) return;
			items.current.set(key, node);
			/**
			 * Lets go of the item and its ref, so neither outlives the item. Each
			 * check skips a newer element or ref the key has gained since.
			 */
			return () => {
				if (items.current.get(key) === node) items.current.delete(key);
				if (refs.current.get(key) === ref) refs.current.delete(key);
			};
		};
		refs.current.set(key, ref);
		return ref;
	}, []);

	const scrollTo = useCallback(
		(key: K, behavior?: ScrollBehavior): boolean => {
			const item = items.current.get(key);
			const region = regionRef.current;
			if (!item || !region) return false;
			region.scrollTo({
				top: region.scrollTop + distanceFromTop(item, region, offset),
				behavior,
			});
			return true;
		},
		[offset, regionRef],
	);

	return { itemRef, scrollTo, items };
}
