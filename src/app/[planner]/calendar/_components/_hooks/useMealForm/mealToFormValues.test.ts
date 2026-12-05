import { describe, expect, it } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';

import { mealToFormValues } from './mealToFormValues';

describe('mealToFormValues', () => {
	it("fills the meal's fields, with an empty description when it has none", () => {
		const values = mealToFormValues(
			makeCalendarMeal({ date: '2026-11-24', name: 'Dinner - Meatless' }),
		);

		expect(values).toEqual({
			date: '2026-11-24',
			mealName: 'Dinner - Meatless',
			description: '',
			dishes: [],
		});
	});

	it('keeps a description it has', () => {
		const values = mealToFormValues(
			makeCalendarMeal({ description: 'Weeknight' }),
		);

		expect(values.description).toBe('Weeknight');
	});

	it("gives each dish row the dish's id, as its key too", () => {
		const values = mealToFormValues(
			makeCalendarMeal({
				dishes: [{ _id: 'dish-1', name: 'Refried Beans', note: 'Extra lime' }],
			}),
		);

		expect(values.dishes).toEqual([
			{
				_id: 'dish-1',
				key: 'dish-1',
				name: 'Refried Beans',
				source: null,
				note: 'Extra lime',
			},
		]);
	});

	it('gives a dish with no note an empty one', () => {
		const values = mealToFormValues(
			makeCalendarMeal({ dishes: [{ _id: 'dish-1', name: 'Pico de Gallo' }] }),
		);

		expect(values.dishes[0].note).toBe('');
	});

	it.each([
		{
			stored: { saved: { _id: 'saved-1' } },
			source: { kind: 'saved', savedId: 'saved-1' },
		},
		{
			stored: { saved: { _id: 'saved-2', url: 'https://example.com/salsa' } },
			source: { kind: 'saved', savedId: 'saved-2' },
		},
		{
			stored: { url: 'https://example.com/beans' },
			source: { kind: 'reference', text: 'https://example.com/beans' },
		},
		{
			stored: { ref: "Grandma's cookbook" },
			source: { kind: 'reference', text: "Grandma's cookbook" },
		},
	] as const)('links what the dish links ($source.kind)', ({
		stored,
		source,
	}) => {
		const values = mealToFormValues(
			makeCalendarMeal({
				dishes: [{ _id: 'dish-1', name: 'Salsa', source: stored }],
			}),
		);

		expect(values.dishes[0].source).toEqual(source);
	});
});
