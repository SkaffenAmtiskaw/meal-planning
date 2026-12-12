'use client';

import { type RefObject, useCallback } from 'react';

import { distanceFromTop } from '@/_utils/distanceFromTop';
import { findTopmostItem } from '@/_utils/findTopmostItem';

import type { HoldTopItem, UseHoldTopItemOptions } from './types';

const leaveScroll = () => {};

/**
 * Keeps a scroll region's keyed items still while items are added above them,
 * by putting the item at the top back where it was measured before the change.
 * Some browsers already shift the scroll to make up for the items added, and
 * some don't, so it goes by where the item sits rather than by the height
 * added, which would shift twice in the first kind.
 */
export function useHoldTopItem<K>(
	regionRef: RefObject<HTMLElement | null>,
	items: RefObject<ReadonlyMap<K, HTMLElement>>,
	{ offset = 0 }: UseHoldTopItemOptions = {},
): HoldTopItem {
	return useCallback(() => {
		const region = regionRef.current;
		if (!region) return leaveScroll;
		const top = findTopmostItem(items.current, region, offset);
		if (!top) return leaveScroll;
		return () => {
			const item = items.current.get(top.key);
			if (!item) return;
			const moved = distanceFromTop(item, region, offset) - top.distance;
			region.scrollTo({ top: region.scrollTop + moved, behavior: 'instant' });
		};
	}, [items, offset, regionRef]);
}
