'use client';

import { useContext } from 'react';

import { AnnounceContext } from './AnnounceContext';
import type { Announce } from './types';

/**
 * Has a screen reader say a message politely, with nothing shown on screen,
 * such as what an action did when the page itself shows it. Must be used
 * within an AnnounceProvider.
 * @throws Error if used outside of AnnounceProvider
 */
export const useAnnounce = (): Announce => {
	const announce = useContext(AnnounceContext);

	if (announce === null) {
		throw new Error('useAnnounce must be used within an AnnounceProvider');
	}

	return announce;
};
