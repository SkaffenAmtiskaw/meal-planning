'use client';

import { createContext } from 'react';

import type { DishContextValue } from './types';

// Null outside the provider, so the hook can tell a missing provider.
export const DishContext = createContext<DishContextValue | null>(null);
