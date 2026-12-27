'use client';

import { type RefObject, useContext, useEffect, useRef } from 'react';

import { useLayerId } from '@/_hooks/useLayer';

import { JumpKeyContext } from './JumpKeyContext';

/**
 * For anything that pops up over the page: while `active`, F6 goes to the first
 * control in its box. Put the returned ref on the box around its controls, and
 * pass `true` only while it has a control to go to. A floating control that's
 * always showing stays out, because the browser would never get F6.
 */
export function useJumpPlace(
	active: boolean,
): RefObject<HTMLDivElement | null> {
	const jumpKey = useContext(JumpKeyContext);
	if (!jumpKey) {
		throw new Error('useJumpPlace must be used inside JumpKeyProvider');
	}
	const { addPlace } = jumpKey;
	const layerId = useLayerId();
	const boxRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!active) {
			return;
		}
		return addPlace({ layerId, boxRef });
	}, [active, addPlace, layerId]);

	return boxRef;
}
