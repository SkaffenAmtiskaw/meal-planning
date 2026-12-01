import { describe, expect, it } from 'vitest';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { makeDishValues } from '#fixtures/dish';

import { hasMealChanges } from './hasMealChanges';
import { mealToFormValues } from './mealToFormValues';
import type { MealValues } from './types';

const meal = makeCalendarMeal({
	date: '2026-11-24',
	name: 'Dinner - Meatless',
	description: 'Taco night',
	dishes: [
		{
			_id: 'dish-1',
			name: 'Chilaquiles Verdes',
			note: 'Fry the tortillas fresh',
			source: { saved: { _id: 'saved-1' } },
		},
		{ _id: 'dish-2', name: 'Refried Beans' },
		{ _id: 'dish-3', name: 'Pico de Gallo', source: { ref: 'p. 12' } },
	],
});

const stored = (): MealValues => mealToFormValues(meal);

const withDish = (
	values: MealValues,
	index: number,
	change: Partial<MealValues['dishes'][number]>,
): MealValues => ({
	...values,
	dishes: values.dishes.map((dish, at) =>
		at === index ? { ...dish, ...change } : dish,
	),
});

describe('hasMealChanges', () => {
	it('has none while the form holds the meal as stored', () => {
		expect(hasMealChanges(stored(), meal)).toBe(false);
	});

	it('ignores empty dish rows', () => {
		const values = stored();

		expect(
			hasMealChanges(
				{
					...values,
					dishes: [...values.dishes, makeDishValues({ key: 'new' })],
				},
				meal,
			),
		).toBe(false);
	});

	it.each([
		{ field: 'the date', values: { ...stored(), date: '2026-11-26' } },
		{ field: 'the name', values: { ...stored(), mealName: 'Dinner' } },
		{ field: 'the description', values: { ...stored(), description: '' } },
		{
			field: "a dish's name",
			values: withDish(stored(), 1, { name: 'Black Beans' }),
		},
		{
			field: "a dish's note",
			values: withDish(stored(), 0, { note: 'less salt' }),
		},
		{
			field: "a dish's recipe",
			values: withDish(stored(), 0, {
				source: { kind: 'saved', savedId: 'saved-2' },
			}),
		},
		{
			field: "a dish's reference",
			values: withDish(stored(), 2, {
				source: { kind: 'reference', text: 'p. 13' },
			}),
		},
		{
			field: 'a recipe swapped for a reference',
			values: withDish(stored(), 0, {
				source: { kind: 'reference', text: 'saved-1' },
			}),
		},
		{
			field: 'an unlinked dish',
			values: withDish(stored(), 2, { source: null }),
		},
		{
			field: 'a deleted dish',
			values: { ...stored(), dishes: stored().dishes.slice(0, 2) },
		},
		{
			field: 'a new dish with something in it',
			values: {
				...stored(),
				dishes: [
					...stored().dishes,
					makeDishValues({ key: 'new', name: 'Salsa' }),
				],
			},
		},
		{
			field: 'dishes in a new order',
			values: { ...stored(), dishes: stored().dishes.toReversed() },
		},
	])('has one after a change to $field', ({ values }) => {
		expect(hasMealChanges(values, meal)).toBe(true);
	});
});
