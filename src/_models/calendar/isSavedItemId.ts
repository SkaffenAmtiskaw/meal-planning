import type { DishInterface } from './zMealInterface';

// A stored dish keeps a saved item's id as a bare string; a URL or free text is an object.
export const isSavedItemId = (
	source: DishInterface['source'],
): source is string => typeof source === 'string';
