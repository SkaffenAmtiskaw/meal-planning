import type { ShownDishSource } from './types';

// A reference to a book or other text, with no link to follow.
export const isCookbookReference = (
	source: ShownDishSource,
): source is Extract<ShownDishSource, { kind: 'reference' }> =>
	source.kind === 'reference' && !source.link;
