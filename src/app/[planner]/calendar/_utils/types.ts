import type { DishInterface } from '@/_models/types';

/**
 * A dish to show. A saved item is wrapped in `saved`, so a bookmark, which has
 * a url too, can't be mistaken for a typed web link.
 */
export type ResolvedDish = Omit<DishInterface, 'source'> & {
	source?:
		| Exclude<DishInterface['source'], string>
		| { saved: { _id: string; url?: string } };
};
