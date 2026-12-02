import type { z } from 'zod';

import type { zDeletedMeal } from './zDeletedMeal';
import type { zDishSource } from './zDishSource';
import type { zMealInput } from './zMealInput';

export type DeletedMeal = z.infer<typeof zDeletedMeal>;
export type DishSource = z.infer<typeof zDishSource>;
export type MealInput = z.infer<typeof zMealInput>;
