'use client';

import { createContext } from 'react';

import type { CalendarGridFocusValue } from './types';

// Null outside the provider, so the hooks can tell when they're used without one.
export const CalendarGridFocusContext =
	createContext<CalendarGridFocusValue | null>(null);
