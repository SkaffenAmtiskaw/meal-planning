'use client';

import { createContext } from 'react';

// Null outside the provider, so the hook can tell when it's used without one.
export const IsMobileContext = createContext<boolean | null>(null);
