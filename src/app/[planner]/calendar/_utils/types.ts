import type { DishInterface } from '@/_models/types';

/** A dish to show, with a saved-item source resolved to its `_id`, and a bookmark's url beside it. */
export type ResolvedDish = Omit<DishInterface, 'source'> & {
	source?: DishInterface['source'] | { _id: string; url?: string };
};
