import { z } from 'zod';

import { isNamelessDish } from './isNamelessDish';
import { zRequiredMealFields } from './zRequiredMealFields';
import type { DishValues } from './types';

/**
 * What a save checks. The save button stays off until the required fields are filled,
 * so only a nameless dish ever stops a save, with its error on its name.
 */
export const zMealValues = zRequiredMealFields.extend({
	dishes: z.array(
		z.custom<DishValues>().refine((dish) => !isNamelessDish(dish), {
			path: ['name'],
			error: 'Name this dish, or delete it.',
		}),
	),
});
