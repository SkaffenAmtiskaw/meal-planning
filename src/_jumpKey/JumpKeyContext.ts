'use client';

import { createContext } from 'react';

import type { JumpKeyContextValue } from './types';

export const JumpKeyContext = createContext<JumpKeyContextValue | null>(null);
