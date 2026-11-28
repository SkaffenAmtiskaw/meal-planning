'use client';

import { createContext } from 'react';

import type { RegisterLayer } from './types';

export const ModalLayersContext = createContext<RegisterLayer | null>(null);
