import type { SavedItem } from '@/_actions/library/types';
import type { DishInterface } from '@/_models/types';

import type { ResolvedDish } from './types';

export const resolveDishSource = (
	dish: DishInterface,
	savedMap: Map<string, SavedItem>,
): ResolvedDish => {
	if (typeof dish.source === 'string') {
		const saved = savedMap.get(dish.source);
		if (saved) {
			return {
				...dish,
				source:
					saved.kind === 'bookmark'
						? { _id: saved._id, url: saved.url }
						: { _id: saved._id },
			};
		}
	}
	return dish;
};
