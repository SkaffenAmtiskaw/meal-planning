'use client';

import { type RefObject, useEffect, useEffectEvent } from 'react';

import type { UseOnVisibleOptions } from './types';

/**
 * Calls onVisible each time an element comes into a scroll region's area,
 * grown by a margin. When it starts watching, it calls onVisible at once if
 * the element is already in the area.
 */
export function useOnVisible(
	ref: RefObject<HTMLElement | null>,
	onVisible: () => void,
	{ rootRef, margin }: UseOnVisibleOptions,
): void {
	const report = useEffectEvent(() => onVisible());

	useEffect(() => {
		const element = ref.current;
		const root = rootRef.current;
		if (!element || !root) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) report();
			},
			{ root, rootMargin: margin },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref, rootRef, margin]);
}
