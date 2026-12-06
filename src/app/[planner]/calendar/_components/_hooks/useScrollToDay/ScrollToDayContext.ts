'use client';

import { createContext } from 'react';

import type { ScrollToDayValue } from './types';

// Null outside the provider, so the hooks can tell when they're used without one.
export const ScrollToDayContext = createContext<ScrollToDayValue | null>(null);
