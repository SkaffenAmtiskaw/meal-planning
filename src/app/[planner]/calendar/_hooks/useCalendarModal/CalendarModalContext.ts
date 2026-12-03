'use client';

import { createContext } from 'react';

import type { CalendarModalContextValue } from './types';

// Null outside the provider, so the hook can tell when it's used without one.
export const CalendarModalContext =
	createContext<CalendarModalContextValue | null>(null);
