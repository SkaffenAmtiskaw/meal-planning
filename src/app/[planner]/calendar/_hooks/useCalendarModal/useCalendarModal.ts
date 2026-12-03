'use client';

import { useContext } from 'react';

import { CalendarModalContext } from './CalendarModalContext';
import type { CalendarModalContextValue } from './types';

/**
 * Hook to access the calendar modal context value.
 * Must be used within a CalendarModalProvider.
 * @throws Error if used outside of CalendarModalProvider
 */
export const useCalendarModal = (): CalendarModalContextValue => {
	const context = useContext(CalendarModalContext);

	if (context === null) {
		throw new Error(
			'useCalendarModal must be used within a CalendarModalProvider',
		);
	}

	return context;
};
