import type { DishSource } from '@/_actions/calendar/types';

import type { useMealDishes } from './useMealDishes';
import type { useMealForm } from './useMealForm';

export type DishValues = {
	// The stored dish a row was filled from. A new row has none.
	_id?: string;
	// Keeps a row's identity as dishes come and go. A new row gets a random one.
	key: string;
	name: string;
	// Null while nothing is linked.
	source: DishSource | null;
	note: string;
};

export type MealValues = {
	// An ISO date, or '' while the meal has no date.
	date: string;
	mealName: string;
	description: string;
	dishes: DishValues[];
};

export type MealForm = ReturnType<typeof useMealForm>;

export type MealDishes = ReturnType<typeof useMealDishes>;
