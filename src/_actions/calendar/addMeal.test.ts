import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import { isSavedItemId } from '@/_models/calendar';
import { newId } from '@/_models/database/newId';
import { reportError } from '@/_reporting/reportError';

import { addMeal } from './addMeal';
import { zAddMealInput } from './mealInput';

import { appendMeal } from './_utils/appendMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock(
	'@/_actions/calendar/mealInput',
	async () => await import('#mocks/@/_actions/calendar/mealInput'),
);
vi.mock('@/_models/calendar', () => ({
	isSavedItemId: vi.fn(() => false),
}));
vi.mock(
	'@/_models/database/newId',
	async () => await import('#mocks/@/_models/database/newId'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);
vi.mock('./_utils/appendMeal', () => ({
	appendMeal: vi.fn(async () => true),
}));
vi.mock('./_utils/markSavedItemsUsed', () => ({
	markSavedItemsUsed: vi.fn(async () => {}),
}));

const plannerId = '507f1f77bcf86cd799439011';
const savedItemId = '507f1f77bcf86cd799439012';

const validData = {
	plannerId,
	date: '2024-06-15',
	mealName: 'Lunch',
	dishes: [{ name: 'Soup' }],
};

const parsesTo = (data: unknown) =>
	vi
		.mocked(zAddMealInput.safeParse)
		.mockReturnValue({ success: true, data } as never);

const callAddMeal = (data: unknown) => {
	parsesTo(data);
	return addMeal(data);
};

const pushedMeal = () =>
	vi.mocked(appendMeal).mock.calls[0][2] as unknown as Record<string, unknown>;

const pushedDish = () =>
	(pushedMeal().dishes as Array<Record<string, unknown>>)[0];

describe('addMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		parsesTo(validData);
	});

	describe('authorization', () => {
		it("checks write access to the meal's planner", async () => {
			await addMeal(validData);

			expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
		});
	});

	describe('when authorized', () => {
		describe('adding meal to calendar', () => {
			it("adds the meal after the day's other meals", async () => {
				await addMeal(validData);

				expect(appendMeal).toHaveBeenCalledOnce();
				expect(appendMeal).toHaveBeenCalledWith(
					plannerId,
					'2024-06-15',
					expect.objectContaining({ name: 'Lunch' }),
				);
			});

			it('returns Planner not found when there is no such planner', async () => {
				vi.mocked(appendMeal).mockResolvedValueOnce(false);

				const result = await addMeal(validData);

				expect(result).toEqual({ ok: false, error: 'Planner not found' });
			});

			it('gives the meal and each dish a new id', async () => {
				vi.mocked(newId)
					.mockReturnValueOnce('toast-id')
					.mockReturnValueOnce('tea-id')
					.mockReturnValueOnce('meal-id');

				await callAddMeal({
					...validData,
					dishes: [{ name: 'Toast' }, { name: 'Tea' }],
				});

				expect(pushedMeal()).toMatchObject({
					_id: 'meal-id',
					dishes: [
						{ _id: 'toast-id', name: 'Toast' },
						{ _id: 'tea-id', name: 'Tea' },
					],
				});
			});
		});

		describe('dish source mapping', () => {
			it("stores a saved source as the saved item's id", async () => {
				await callAddMeal({
					...validData,
					dishes: [
						{ name: 'Pasta', source: { kind: 'saved', savedId: savedItemId } },
					],
				});

				expect(pushedDish().source).toBe(savedItemId);
			});

			it('stores a reference that is a URL as a url object', async () => {
				await callAddMeal({
					...validData,
					dishes: [
						{
							name: 'Pasta',
							source: { kind: 'reference', text: 'https://example.com' },
						},
					],
				});

				expect(pushedDish().source).toEqual({ url: 'https://example.com' });
			});

			it('stores any other reference as a ref object', async () => {
				await callAddMeal({
					...validData,
					dishes: [
						{
							name: 'Pasta',
							source: { kind: 'reference', text: 'The Flavor Bible' },
						},
					],
				});

				expect(pushedDish().source).toEqual({ ref: 'The Flavor Bible' });
			});

			it('leaves out source when the dish has none', async () => {
				await addMeal(validData);

				expect(pushedDish()).not.toHaveProperty('source');
			});
		});

		describe('optional fields', () => {
			it('includes description when provided', async () => {
				await callAddMeal({ ...validData, description: 'A hearty lunch' });

				expect(pushedMeal().description).toBe('A hearty lunch');
			});

			it('leaves out description when it is empty', async () => {
				await callAddMeal({ ...validData, description: '' });

				expect(pushedMeal()).not.toHaveProperty('description');
			});

			it('includes dish note when provided', async () => {
				await callAddMeal({
					...validData,
					dishes: [{ name: 'Pasta', note: 'Extra cheese' }],
				});

				expect(pushedDish().note).toBe('Extra cheese');
			});

			it('leaves out dish note when the dish has none', async () => {
				await callAddMeal({
					...validData,
					dishes: [{ name: 'Pasta', note: undefined }],
				});

				expect(pushedDish()).not.toHaveProperty('note');
			});
		});

		describe('marking linked saved items used', () => {
			const savedAt = new Date('2026-11-26T10:00:00Z');

			beforeEach(() => {
				vi.useFakeTimers({ now: savedAt });
			});

			afterEach(() => {
				vi.useRealTimers();
			});

			it("stamps the saved items the meal's stored dishes link with the time of the save, not the meal's date", async () => {
				vi.mocked(isSavedItemId).mockImplementation(
					(source) => source === savedItemId,
				);

				await callAddMeal({
					...validData,
					date: '2026-12-20',
					dishes: [
						{ name: 'Pasta', source: { kind: 'saved', savedId: savedItemId } },
						{ name: 'Salad', source: { kind: 'reference', text: 'p. 12' } },
					],
				});

				expect(markSavedItemsUsed).toHaveBeenCalledWith(
					plannerId,
					[savedItemId],
					savedAt,
				);
			});

			it('marks nothing when the planner is not found', async () => {
				vi.mocked(appendMeal).mockResolvedValueOnce(false);

				await addMeal(validData);

				expect(markSavedItemsUsed).not.toHaveBeenCalled();
			});

			it('reports a failed stamp and still saves the meal', async () => {
				const error = new Error('write failed');
				vi.mocked(markSavedItemsUsed).mockRejectedValueOnce(error);

				const result = await addMeal(validData);

				expect(reportError).toHaveBeenCalledWith(error);
				expect(result).toEqual({ ok: true, data: undefined });
			});

			it('reports nothing when the stamp succeeds', async () => {
				await addMeal(validData);

				expect(reportError).not.toHaveBeenCalled();
			});
		});

		it("invalidates the planner's calendar and saved items and returns no data", async () => {
			const result = await addMeal(validData);

			expect(invalidate).toHaveBeenCalledWith([
				plannerCache.calendar(plannerId),
				plannerCache.saved(plannerId),
			]);
			expect(result).toEqual({ ok: true, data: undefined });
		});
	});
});
