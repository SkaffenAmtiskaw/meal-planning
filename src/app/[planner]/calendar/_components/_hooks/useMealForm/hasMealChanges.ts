import type { DishSource } from '@/_actions/calendar/types';

import { isBlankDish } from './isBlankDish';
import { mealToFormValues } from './mealToFormValues';
import type { DishValues, MealValues } from './types';

import type { CalendarMeal } from '../../Calendar';

const isSameSource = (a: DishSource | null, b: DishSource | null): boolean => {
	if (a === null || b === null) return a === b;
	if (a.kind === 'saved') return b.kind === 'saved' && a.savedId === b.savedId;
	return b.kind === 'reference' && a.text === b.text;
};

// A row's key only tracks it while the form is open, so it isn't part of the dish.
const isSameDish = (a: DishValues, b: DishValues): boolean =>
	a._id === b._id &&
	a.name === b.name &&
	a.note === b.note &&
	isSameSource(a.source, b.source);

/**
 * Whether the form holds anything the stored meal doesn't. It compares with
 * the meal as stored rather than with the form's starting values, so a note
 * carried in from the read view counts. A blank row isn't saved, so it isn't
 * a change.
 */
export const hasMealChanges = (
	values: MealValues,
	meal: CalendarMeal,
): boolean => {
	const stored = mealToFormValues(meal);
	const dishes = values.dishes.filter((dish) => !isBlankDish(dish));

	return (
		values.date !== stored.date ||
		values.mealName !== stored.mealName ||
		values.description !== stored.description ||
		dishes.length !== stored.dishes.length ||
		dishes.some((dish, index) => !isSameDish(dish, stored.dishes[index]))
	);
};
