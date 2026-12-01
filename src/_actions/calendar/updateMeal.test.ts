import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import { planners } from '@/_models/database/planners';

import { updateMeal } from './updateMeal';

import { ensureDay } from './_utils/ensureDay';
import { findMeal } from './_utils/findMeal';
import { markSavedItemsUsed } from './_utils/markSavedItemsUsed';
import { toStoredMeal } from './_utils/toStoredMeal';
import { writeMealMove } from './_utils/writeMealMove';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock('./_utils/ensureDay', () => ({ ensureDay: vi.fn() }));
vi.mock('./_utils/findMeal', () => ({ findMeal: vi.fn() }));
vi.mock('./_utils/markSavedItemsUsed', () => ({
	markSavedItemsUsed: vi.fn(async () => {}),
}));
vi.mock('./_utils/toStoredMeal', () => ({ toStoredMeal: vi.fn() }));
vi.mock('./_utils/writeMealMove', () => ({ writeMealMove: vi.fn() }));

const plannerId = '507f1f77bcf86cd799439011';
const mealId = '507f1f77bcf86cd799439012';

const dinner = {
	_id: mealId,
	name: 'Dinner',
	dishes: [{ _id: 'beans-1', name: 'Refried Beans' }],
};
const tuesday = { date: '2026-11-24', meals: [dinner] };
const found = { day: tuesday, index: 0, meal: dinner };

const saved = {
	_id: mealId,
	name: 'Dinner',
	dishes: [{ _id: 'beans-1', name: 'Black Beans' }],
};

const mealInput = {
	date: '2026-11-24',
	mealName: 'Dinner',
	dishes: [{ _id: '507f1f77bcf86cd799439013', name: 'Black Beans' }],
};

const save = (date = '2026-11-24') =>
	updateMeal({ plannerId, mealId, ...mealInput, date });

describe('updateMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(findMeal).mockResolvedValue(found);
		vi.mocked(toStoredMeal).mockReturnValue(saved);
		vi.mocked(ensureDay).mockResolvedValue(true);
		vi.mocked(writeMealMove).mockResolvedValue(true);
	});

	it("checks write access to the meal's planner", async () => {
		await save();

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it('makes the meal to store from the input over the meal as read', async () => {
		await save();

		expect(findMeal).toHaveBeenCalledWith(plannerId, mealId);
		expect(toStoredMeal).toHaveBeenCalledWith(
			{ ...mealInput, description: undefined },
			dinner,
		);
	});

	it('returns Meal not found and writes nothing when no planner holds the meal', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(undefined);

		const result = await save();

		expect(planners.updateOne).not.toHaveBeenCalled();
		expect(writeMealMove).not.toHaveBeenCalled();
		expect(markSavedItemsUsed).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	describe('on the same day', () => {
		it('replaces the meal in place, only if it is still as read', async () => {
			await save();

			expect(planners.updateOne).toHaveBeenCalledWith(
				{
					_id: plannerId,
					calendar: { $elemMatch: { date: '2026-11-24', meals: dinner } },
				},
				{ $set: { 'calendar.$[day].meals.$[meal]': saved } },
				{
					arrayFilters: [{ 'day.date': '2026-11-24' }, { 'meal._id': mealId }],
				},
			);
			expect(writeMealMove).not.toHaveBeenCalled();
		});

		it('returns Meal not found and marks nothing when the meal changed after it was read', async () => {
			vi.mocked(planners.updateOne).mockResolvedValueOnce({
				matchedCount: 0,
			} as never);

			const result = await save();

			expect(markSavedItemsUsed).not.toHaveBeenCalled();
			expect(result).toEqual({ ok: false, error: 'Meal not found' });
		});
	});

	describe('on a new date', () => {
		it('makes sure the new day exists, then moves the saved meal onto the end of it', async () => {
			await save('2026-11-26');

			expect(ensureDay).toHaveBeenCalledWith(plannerId, '2026-11-26');
			expect(writeMealMove).toHaveBeenCalledWith(
				plannerId,
				found,
				saved,
				'2026-11-26',
			);
			expect(vi.mocked(ensureDay).mock.invocationCallOrder[0]).toBeLessThan(
				vi.mocked(writeMealMove).mock.invocationCallOrder[0],
			);
			expect(planners.updateOne).not.toHaveBeenCalled();
		});

		it('returns Planner not found and writes nothing when the day cannot be made', async () => {
			vi.mocked(ensureDay).mockResolvedValueOnce(false);

			const result = await save('2026-11-26');

			expect(writeMealMove).not.toHaveBeenCalled();
			expect(result).toEqual({ ok: false, error: 'Planner not found' });
		});

		it('returns Meal not found and marks nothing when the meal changed after it was read', async () => {
			vi.mocked(writeMealMove).mockResolvedValueOnce(false);

			const result = await save('2026-11-26');

			expect(markSavedItemsUsed).not.toHaveBeenCalled();
			expect(result).toEqual({ ok: false, error: 'Meal not found' });
		});
	});

	it("marks the saved meal's linked saved items used", async () => {
		await save();

		expect(markSavedItemsUsed).toHaveBeenCalledWith(plannerId, saved.dishes);
	});

	it("invalidates the planner's calendar and saved items and returns no data", async () => {
		const result = await save();

		expect(invalidate).toHaveBeenCalledWith([
			plannerCache.calendar(plannerId),
			plannerCache.saved(plannerId),
		]);
		expect(result).toEqual({ ok: true, data: undefined });
	});

	it('refuses a meal with no name before reading anything', async () => {
		const result = await updateMeal({
			plannerId,
			mealId,
			...mealInput,
			mealName: '',
		});

		expect(findMeal).not.toHaveBeenCalled();
		expect(result.ok).toBe(false);
	});
});
