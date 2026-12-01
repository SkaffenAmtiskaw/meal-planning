import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { MealInput } from '@/_actions/calendar/types';
import type { MealInterface } from '@/_models/calendar';
import { newId } from '@/_models/database/newId';

import { toStoredMeal } from './toStoredMeal';

vi.mock(
	'@/_models/database/newId',
	async () => await import('#mocks/@/_models/database/newId'),
);

const savedItemId = '507f1f77bcf86cd799439012';

const input = {
	date: '2026-11-24',
	mealName: 'Lunch',
	dishes: [{ name: 'Soup' }],
};

const storedDish = (dish: MealInput['dishes'][number]) =>
	toStoredMeal({ ...input, dishes: [dish] }).dishes[0];

const existing: MealInterface = {
	_id: 'meal-1',
	name: 'Dinner',
	dishes: [
		{ _id: 'beans-1', name: 'Refried Beans' },
		{ _id: 'pico-1', name: 'Pico de Gallo' },
	],
};

describe('toStoredMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	describe('ids', () => {
		it('gives a new meal and each of its dishes a new id', () => {
			vi.mocked(newId)
				.mockReturnValueOnce('toast-id')
				.mockReturnValueOnce('tea-id')
				.mockReturnValueOnce('meal-id');

			const meal = toStoredMeal({
				...input,
				dishes: [{ name: 'Toast' }, { name: 'Tea' }],
			});

			expect(meal).toMatchObject({
				_id: 'meal-id',
				dishes: [
					{ _id: 'toast-id', name: 'Toast' },
					{ _id: 'tea-id', name: 'Tea' },
				],
			});
		});

		it("keeps the existing meal's id", () => {
			expect(toStoredMeal(input, existing)._id).toBe('meal-1');
		});

		it('keeps the id of a dish the existing meal has, and gives any other dish a new one', () => {
			vi.mocked(newId).mockReturnValueOnce('salsa-id');

			const meal = toStoredMeal(
				{
					...input,
					dishes: [{ _id: 'beans-1', name: 'Black Beans' }, { name: 'Salsa' }],
				},
				existing,
			);

			expect(meal.dishes).toEqual([
				{ _id: 'beans-1', name: 'Black Beans' },
				{ _id: 'salsa-id', name: 'Salsa' },
			]);
		});

		it('gives a new id to a dish whose id the existing meal does not have', () => {
			vi.mocked(newId).mockReturnValueOnce('fresh-id');

			const meal = toStoredMeal(
				{ ...input, dishes: [{ _id: 'other-meal-dish', name: 'Rice' }] },
				existing,
			);

			expect(meal.dishes[0]._id).toBe('fresh-id');
		});

		it('gives a new id to a dish with an id when there is no existing meal', () => {
			vi.mocked(newId).mockReturnValue('fresh-id');

			const meal = toStoredMeal({
				...input,
				dishes: [{ _id: 'beans-1', name: 'Beans' }],
			});

			expect(meal.dishes[0]._id).toBe('fresh-id');
		});
	});

	describe('dish source', () => {
		it("stores a saved source as the saved item's id", () => {
			expect(
				storedDish({
					name: 'Pasta',
					source: { kind: 'saved', savedId: savedItemId },
				}).source,
			).toBe(savedItemId);
		});

		it('stores a reference that is a URL as a url object', () => {
			expect(
				storedDish({
					name: 'Pasta',
					source: { kind: 'reference', text: 'https://example.com' },
				}).source,
			).toEqual({ url: 'https://example.com' });
		});

		it('stores any other reference as a ref object', () => {
			expect(
				storedDish({
					name: 'Pasta',
					source: { kind: 'reference', text: 'The Flavor Bible' },
				}).source,
			).toEqual({ ref: 'The Flavor Bible' });
		});

		it('leaves out source when the dish has none', () => {
			expect(storedDish({ name: 'Pasta' })).not.toHaveProperty('source');
		});
	});

	describe('optional fields', () => {
		it('includes description when provided', () => {
			expect(
				toStoredMeal({ ...input, description: 'A hearty lunch' }).description,
			).toBe('A hearty lunch');
		});

		it('leaves out description when it is empty', () => {
			expect(toStoredMeal({ ...input, description: '' })).not.toHaveProperty(
				'description',
			);
		});

		it('includes dish note when provided', () => {
			expect(storedDish({ name: 'Pasta', note: 'Extra cheese' }).note).toBe(
				'Extra cheese',
			);
		});

		it('leaves out dish note when the dish has none', () => {
			expect(storedDish({ name: 'Pasta', note: undefined })).not.toHaveProperty(
				'note',
			);
		});
	});
});
