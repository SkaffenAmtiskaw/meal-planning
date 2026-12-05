'use client';

import { createContext } from 'react';

import type { Announce } from './types';

// Null outside the provider, so the hook can tell when it's used without one.
export const AnnounceContext = createContext<Announce | null>(null);
