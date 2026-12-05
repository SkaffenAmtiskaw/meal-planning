'use client';

import { useContext } from 'react';

import { IsMobileContext } from './IsMobileContext';

/**
 * Whether the window is below Mantine's `sm` breakpoint.
 * @throws Error if used outside of IsMobileProvider
 */
export function useIsMobile(): boolean {
	const isMobile = useContext(IsMobileContext);

	if (isMobile === null) {
		throw new Error('useIsMobile must be used within an IsMobileProvider');
	}

	return isMobile;
}
