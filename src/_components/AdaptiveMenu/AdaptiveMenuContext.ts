'use client';

import { createContext } from 'react';

// What the phone sheet gives its items. Null outside the sheet, so an item can tell when it's used without one.
export const AdaptiveMenuContext = createContext<{
	closeForItem: () => void;
} | null>(null);
