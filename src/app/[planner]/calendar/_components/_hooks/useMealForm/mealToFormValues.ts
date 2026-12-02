import type { DishSource } from '@/_actions/calendar/types';

import type { DishValues, MealValues } from './types';

import type { CalendarMeal } from '../../Calendar';

type StoredDish = CalendarMeal['dishes'][number];

// A typed link is a reference in the form, whether the server stored it as a web link or as text.
const toDishSource = (source: StoredDish['source']): DishSource | null => {
	if (!source) return null;
	if ('saved' in source) return { kind: 'saved', savedId: source.saved._id };
	return { kind: 'reference', text: 'url' in source ? source.url : source.ref };
};

const toDishValues = (dish: StoredDish): DishValues => ({
	_id: dish._id,
	key: dish._id,
	name: dish.name,
	source: toDishSource(dish.source),
	note: dish.note ?? '',
});

// A stored meal's values, so editing starts from the meal as it is.
export const mealToFormValues = (meal: CalendarMeal): MealValues => ({
	date: meal.date,
	mealName: meal.name,
	description: meal.description ?? '',
	dishes: meal.dishes.map(toDishValues),
});
