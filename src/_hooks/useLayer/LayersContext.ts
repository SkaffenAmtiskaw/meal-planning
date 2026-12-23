'use client';

import { createContext } from 'react';

import type { LayerList } from './types';

export const LayersContext = createContext<LayerList | null>(null);
