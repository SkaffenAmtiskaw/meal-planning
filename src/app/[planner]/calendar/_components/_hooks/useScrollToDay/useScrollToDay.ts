'use client';

import { useContext } from 'react';

import { ScrollToDayContext } from './ScrollToDayContext';
import type { ScrollToDayValue } from './types';

/**
 * Brings a day to the top of the calendar list on screen, if there is one.
 * Must be used within a ScrollToDayProvider.
 * @throws Error if used outside of ScrollToDayProvider
 */
export const useScrollToDay = (): Pick<ScrollToDayValue, 'scrollToDay'> => {
	const context = useContext(ScrollToDayContext);

	if (context === null) {
		throw new Error('useScrollToDay must be used within a ScrollToDayProvider');
	}

	return { scrollToDay: context.scrollToDay };
};
