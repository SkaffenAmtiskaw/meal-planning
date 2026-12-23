'use client';

import { createContext } from 'react';

import type { SnackbarProps } from './types';

/**
 * Gives a slot the bar to draw for its layer. Kept apart from SnackbarContext,
 * so what useSnackbar gives callers stays `show`. Null outside the provider.
 */
export const SnackbarSlotContext = createContext<
	((layerId: string | null) => SnackbarProps) | null
>(null);
