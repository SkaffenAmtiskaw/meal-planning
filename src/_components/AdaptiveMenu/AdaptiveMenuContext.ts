'use client';

import { createContext } from 'react';

// What the menu gives its items. Null outside a menu, so an item can tell when it's used without one.
export const AdaptiveMenuContext = createContext<{
	closeForItem: () => void;
} | null>(null);
