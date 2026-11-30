import type { z } from 'zod';

import type { zDishSource, zMealInput } from './mealInput';

export type DishSource = z.infer<typeof zDishSource>;
export type MealInput = z.infer<typeof zMealInput>;

// Where a moved meal came from, so an Undo can put it back in the same place.
export type MovedMeal = { fromDate: string; fromIndex: number };
