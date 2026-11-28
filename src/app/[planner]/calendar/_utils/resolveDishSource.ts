import type { SavedItem } from '@/_actions/library/types';
import type { DishInterface } from '@/_models/types';

import type { ResolvedDish } from './types';

export const resolveDishSource = (
	dish: DishInterface,
	savedMap: Map<string, SavedItem>,
): ResolvedDish => {
	if (typeof dish.source !== 'string') {
		return { ...dish, source: dish.source };
	}

	const saved = savedMap.get(dish.source);

	// A saved item that's since been deleted leaves only its id, which nothing can show.
	if (!saved) {
		return { ...dish, source: undefined };
	}

	return {
		...dish,
		source: {
			saved:
				saved.kind === 'bookmark'
					? { _id: saved._id, url: saved.url }
					: { _id: saved._id },
		},
	};
};
