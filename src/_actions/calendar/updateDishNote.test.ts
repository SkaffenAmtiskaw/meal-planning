import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import { planners } from '@/_models/database/planners';

import { updateDishNote } from './updateDishNote';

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

const plannerId = '507f1f77bcf86cd799439011';
const mealId = 'meal-1';
const dishId = 'dish-1';

const NOTE_PATH = 'calendar.$[day].meals.$[meal].dishes.$[dish].note';

const filter = {
	_id: plannerId,
	calendar: {
		$elemMatch: {
			meals: { $elemMatch: { _id: mealId, 'dishes._id': dishId } },
		},
	},
};

const options = {
	arrayFilters: [
		{ 'day.meals._id': mealId },
		{ 'meal._id': mealId },
		{ 'dish._id': dishId },
	],
};

const saveNote = (note: string) =>
	updateDishNote({ plannerId, mealId, dishId, note });

describe('updateDishNote', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("checks write access to the meal's planner", async () => {
		await saveNote('Two cans of pintos, rinsed.');

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("replaces the dish's note", async () => {
		await saveNote('Two cans of pintos, rinsed.');

		expect(planners.updateOne).toHaveBeenCalledWith(
			filter,
			{ $set: { [NOTE_PATH]: 'Two cans of pintos, rinsed.' } },
			options,
		);
	});

	it('stores the note without its outer spaces', async () => {
		await saveNote('  Two cans  ');

		expect(planners.updateOne).toHaveBeenCalledWith(
			filter,
			{ $set: { [NOTE_PATH]: 'Two cans' } },
			options,
		);
	});

	it.each([
		['empty', ''],
		['only spaces and blank lines', '  \n\n  '],
	])('removes the note when the note is %s', async (_case, note) => {
		await saveNote(note);

		expect(planners.updateOne).toHaveBeenCalledWith(
			filter,
			{ $unset: { [NOTE_PATH]: '' } },
			options,
		);
	});

	it('returns Dish not found when the meal or dish is gone', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		const result = await saveNote('Two cans');

		expect(result).toEqual({ ok: false, error: 'Dish not found' });
	});

	it("invalidates only the planner's calendar and returns no data", async () => {
		const result = await saveNote('Two cans');

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
		expect(result).toEqual({ ok: true, data: undefined });
	});
});
