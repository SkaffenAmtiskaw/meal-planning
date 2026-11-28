import type { ShownDishSource } from './types';

// A dish's link leaves the app, so it opens in a new tab.
export const opensInNewTab = (source: ShownDishSource): boolean =>
	source.kind !== 'none' && source.link?.external === true;
