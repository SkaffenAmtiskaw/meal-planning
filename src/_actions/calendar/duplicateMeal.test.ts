import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import { isSavedItemId, type MealInterface } from '@/_models/calendar';
import { withNewId } from '@/_models/database/withNewId';
import { reportError } from '@/_reporting/reportError';

import { duplicateMeal } from './duplicateMeal';

import { appendMeal } from './_utils/appendMeal';
import { findMeal } from './_utils/findMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock('@/_models/calendar', () => ({
	isSavedItemId: vi.fn(() => false),
}));
vi.mock('@/_models/database/withNewId', () => ({
	withNewId: vi.fn((item) => item),
}));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);
vi.mock('./_utils/appendMeal', () => ({
	appendMeal: vi.fn(async () => true),
}));
vi.mock('./_utils/findMeal', () => ({
	findMeal: vi.fn(),
}));
vi.mock('./_utils/markSavedItemsUsed', () => ({
	markSavedItemsUsed: vi.fn(async () => {}),
}));

const plannerId = '507f1f77bcf86cd799439011';
const recipeId = '507f1f77bcf86cd799439012';

const borscht: MealInterface = {
	_id: 'borscht',
	name: 'Baba Yaga Borscht',
	description: 'Sunday supper',
	dishes: [
		{ _id: 'soup', name: 'Soup', source: recipeId },
		{ _id: 'bread', name: 'Bread', source: { ref: 'p. 12' }, note: 'rye' },
	],
};
const thursday = { date: '2026-09-24', meals: [borscht] };

const copyTo = (toDate: string) =>
	duplicateMeal({ plannerId, mealId: 'borscht', toDate });

const appendedMeal = () => vi.mocked(appendMeal).mock.calls[0][2];

describe('duplicateMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(findMeal).mockResolvedValue({
			day: thursday,
			index: 0,
			meal: borscht,
		});
	});

	it("checks write access to the meal's planner", async () => {
		await copyTo('2026-09-25');

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("finds the meal in the meal's planner", async () => {
		await copyTo('2026-09-25');

		expect(findMeal).toHaveBeenCalledWith(plannerId, 'borscht');
	});

	it("adds a copy of the meal, with its dishes, notes and links, after the day's other meals", async () => {
		const result = await copyTo('2026-09-25');

		expect(appendMeal).toHaveBeenCalledWith(
			plannerId,
			'2026-09-25',
			expect.objectContaining({
				name: 'Baba Yaga Borscht',
				description: 'Sunday supper',
				dishes: [
					expect.objectContaining({ name: 'Soup', source: recipeId }),
					expect.objectContaining({
						name: 'Bread',
						source: { ref: 'p. 12' },
						note: 'rye',
					}),
				],
			}),
		);
		expect(result).toEqual({ ok: true, data: undefined });
	});

	// A dish's note is saved by the dish's id, so a copy sharing ids could change the original's note.
	it('gives the copy and each of its dishes a new id', async () => {
		vi.mocked(withNewId).mockImplementation((item) => ({
			...item,
			_id: `${item._id}-copy`,
		}));

		await copyTo('2026-09-25');

		expect(appendedMeal()).toMatchObject({
			_id: 'borscht-copy',
			dishes: [{ _id: 'soup-copy' }, { _id: 'bread-copy' }],
		});
	});

	it("copies the meal onto its own day, after the day's other meals", async () => {
		await copyTo('2026-09-24');

		expect(appendMeal).toHaveBeenCalledWith(
			plannerId,
			'2026-09-24',
			expect.objectContaining({ name: 'Baba Yaga Borscht' }),
		);
	});

	it('returns Meal not found, and adds nothing, when there is no such meal', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(undefined);

		const result = await copyTo('2026-09-25');

		expect(result).toEqual({ ok: false, error: 'Meal not found' });
		expect(appendMeal).not.toHaveBeenCalled();
	});

	it('returns Planner not found when there is no such planner', async () => {
		vi.mocked(appendMeal).mockResolvedValueOnce(false);

		const result = await copyTo('2026-09-25');

		expect(result).toEqual({ ok: false, error: 'Planner not found' });
		expect(markSavedItemsUsed).not.toHaveBeenCalled();
	});

	describe('marking linked saved items used', () => {
		const savedAt = new Date('2026-11-30T10:00:00Z');

		beforeEach(() => {
			vi.useFakeTimers({ now: savedAt });
		});

		afterEach(() => {
			vi.useRealTimers();
		});

		it("stamps the saved items the copy's dishes link with the time of the copy", async () => {
			vi.mocked(isSavedItemId).mockImplementation(
				(source) => source === recipeId,
			);

			await copyTo('2026-09-25');

			expect(markSavedItemsUsed).toHaveBeenCalledWith(
				plannerId,
				[recipeId],
				savedAt,
			);
		});

		it('reports a failed stamp and still saves the copy', async () => {
			const error = new Error('write failed');
			vi.mocked(markSavedItemsUsed).mockRejectedValueOnce(error);

			const result = await copyTo('2026-09-25');

			expect(reportError).toHaveBeenCalledWith(error);
			expect(result).toEqual({ ok: true, data: undefined });
		});

		it('reports nothing when the stamp succeeds', async () => {
			await copyTo('2026-09-25');

			expect(reportError).not.toHaveBeenCalled();
		});
	});

	it("invalidates the planner's calendar and saved items", async () => {
		await copyTo('2026-09-25');

		expect(invalidate).toHaveBeenCalledWith([
			plannerCache.calendar(plannerId),
			plannerCache.saved(plannerId),
		]);
	});
});
