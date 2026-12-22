'use client';

import { createContext } from 'react';

import type { Layer } from './types';

// The layer that content is drawn in, or null for content on the page.
export const LayerContext = createContext<Layer | null>(null);
