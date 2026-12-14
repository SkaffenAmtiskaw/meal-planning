'use client';

import { createContext } from 'react';

import type { CalendarFocusValue } from './types';

// Null outside the provider, so the hooks can tell when they're used without one.
export const CalendarFocusContext = createContext<CalendarFocusValue | null>(
	null,
);
