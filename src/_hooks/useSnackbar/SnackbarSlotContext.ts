'use client';

import { createContext } from 'react';

import type { SnackbarSlotContextValue } from './types';

// Kept apart from SnackbarContext, so what useSnackbar gives callers stays `show`. Null outside the provider.
export const SnackbarSlotContext =
	createContext<SnackbarSlotContextValue | null>(null);
