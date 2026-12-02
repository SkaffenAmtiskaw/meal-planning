import { describe, expect, test } from 'vitest';

import { zDishInput } from './zDishInput';

const savedId = '507f1f77bcf86cd799439012';
const dishId = '507f1f77bcf86cd799439013';

const parses = (dish: object) => zDishInput.safeParse(dish).success;

describe('zDishInput', () => {
	test('accepts a dish with no source', () => {
		expect(parses({ name: 'Rice' })).toBe(true);
	});

	test("accepts a dish linked to a saved item's id", () => {
		expect(parses({ name: 'Tacos', source: { kind: 'saved', savedId } })).toBe(
			true,
		);
	});

	test('rejects a saved source whose id is not an id', () => {
		expect(
			parses({ name: 'Tacos', source: { kind: 'saved', savedId: 'tacos' } }),
		).toBe(false);
	});

	test("accepts a dish with a reference's text", () => {
		expect(
			parses({ name: 'Salsa', source: { kind: 'reference', text: 'p. 12' } }),
		).toBe(true);
	});

	test('rejects a reference with no text', () => {
		expect(
			parses({ name: 'Salsa', source: { kind: 'reference', text: '' } }),
		).toBe(false);
	});

	test('rejects a source of another kind', () => {
		expect(parses({ name: 'Salsa', source: { kind: 'url', text: 'x' } })).toBe(
			false,
		);
	});

	test('accepts the id of the stored dish it was filled from', () => {
		expect(parses({ _id: dishId, name: 'Beans' })).toBe(true);
	});

	test('rejects a dish id that is not an id', () => {
		expect(parses({ _id: 'beans', name: 'Beans' })).toBe(false);
	});

	test.each([
		['an empty note', ''],
		['a note of only spaces and blank lines', '  \n \t '],
	])('accepts %s, which comes out as no note', (_, note) => {
		expect(zDishInput.parse({ name: 'Rice', note }).note).toBeUndefined();
	});

	test("trims a note's outer spaces", () => {
		expect(zDishInput.parse({ name: 'Beans', note: '  Two cans  ' }).note).toBe(
			'Two cans',
		);
	});

	test('rejects a dish with no name, saying the name is required', () => {
		const result = zDishInput.safeParse({ name: '' });

		expect(result.error?.issues[0].message).toBe('Dish name is required');
	});
});
