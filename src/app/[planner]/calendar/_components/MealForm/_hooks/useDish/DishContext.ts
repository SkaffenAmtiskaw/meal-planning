'use client';

import { createContext } from 'react';

import type { DishValue } from './types';

// Null outside the provider, so the hook can tell a missing provider.
export const DishContext = createContext<DishValue | null>(null);
