'use client';

import { createContext } from 'react';

// What the menu gives its items. Null outside a menu, so an item can tell when it's used without one.
export const AdaptiveMenuContext = createContext<{
	// Closes the menu with focus on its trigger, so the user has a place while the item's action runs.
	closeToTrigger: () => void;
	// Closes the menu and leaves focus alone, for the layer the item opens to take.
	closeForLayer: () => void;
} | null>(null);
