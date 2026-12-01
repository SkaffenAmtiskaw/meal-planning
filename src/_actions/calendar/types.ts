import type { z } from 'zod';

import type { zDishSource } from './zDishSource';
import type { zMealInput } from './zMealInput';

export type DishSource = z.infer<typeof zDishSource>;
export type MealInput = z.infer<typeof zMealInput>;
