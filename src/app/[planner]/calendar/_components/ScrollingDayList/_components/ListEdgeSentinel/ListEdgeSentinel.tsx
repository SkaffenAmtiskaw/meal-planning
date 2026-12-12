'use client';

import { type ReactElement, type RefObject, useRef } from 'react';

import { useOnVisible } from '@/_hooks';

// A screen ahead, so new days are drawn before the list visibly runs out.
const REACH_MARGIN = '100%';

interface ListEdgeSentinelProps {
	// The list's scroll region.
	rootRef: RefObject<HTMLElement | null>;
	// Called each time the marker comes within a screen of the region.
	onReach: () => void;
}

/**
 * An invisible marker at one end of a calendar list, which asks for more days
 * as scrolling nears it. A fresh marker reports at once if it's already within
 * reach, so a list that keys it by its end keeps asking until the end is out
 * of reach.
 */
export function ListEdgeSentinel({
	rootRef,
	onReach,
}: ListEdgeSentinelProps): ReactElement {
	const ref = useRef<HTMLDivElement>(null);
	useOnVisible(ref, onReach, { rootRef, margin: REACH_MARGIN });

	return <div ref={ref} aria-hidden />;
}
