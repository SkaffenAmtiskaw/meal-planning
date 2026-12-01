import { isBlankDish } from './isBlankDish';
import type { DishValues } from './types';

// A dish that stops a save: something in it, but no name. Spaces count as no name.
export const isNamelessDish = (dish: DishValues): boolean =>
	dish.name.trim() === '' && !isBlankDish(dish);
