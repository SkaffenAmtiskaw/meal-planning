import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';

import { moveMeal } from './moveMeal';

import { ensureDay } from './_utils/ensureDay';
import { findMeal } from './_utils/findMeal';
import { writeMealMove } from './_utils/writeMealMove';

vi.mock(
	'@/_actions/_utils/invalidate',
	async () => await import('#mocks/@/_actions/_utils/invalidate'),
);
vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock('./_utils/ensureDay', () => ({
	ensureDay: vi.fn(async () => true),
}));
vi.mock('./_utils/findMeal', () => ({
	findMeal: vi.fn(),
}));
vi.mock('./_utils/writeMealMove', () => ({
	writeMealMove: vi.fn(async () => true),
}));

const plannerId = '507f1f77bcf86cd799439011';

const meal = (id: string) => ({ _id: id, name: id, dishes: [] });
const dinner = meal('dinner');

const thursday = {
	date: '2026-09-24',
	meals: [meal('breakfast'), dinner, meal('dessert')],
};
const found = {
	day: thursday,
	index: thursday.meals.indexOf(dinner),
	meal: dinner,
};

const moveDinner = (toDate: string, index?: number) =>
	moveMeal({ plannerId, mealId: 'dinner', toDate, index });

describe('moveMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(findMeal).mockResolvedValue(found);
		vi.mocked(ensureDay).mockResolvedValue(true);
		vi.mocked(writeMealMove).mockResolvedValue(true);
	});

	it("checks write access to the meal's planner", async () => {
		await moveDinner('2026-09-25');

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it("finds the meal in the meal's planner", async () => {
		await moveDinner('2026-09-25');

		expect(findMeal).toHaveBeenCalledWith(plannerId, 'dinner');
	});

	it('moves the meal as read to the new day, and says where it came from', async () => {
		const result = await moveDinner('2026-09-25');

		expect(writeMealMove).toHaveBeenCalledWith(
			plannerId,
			found,
			dinner,
			'2026-09-25',
			undefined,
		);
		expect(result).toEqual({
			ok: true,
			data: { fromDate: '2026-09-24', fromIndex: 1 },
		});
	});

	it('puts the meal at the index it is given, as Undo does', async () => {
		await moveDinner('2026-09-25', 0);

		expect(writeMealMove).toHaveBeenCalledWith(
			plannerId,
			found,
			dinner,
			'2026-09-25',
			0,
		);
	});

	it('makes sure the new day exists before moving onto it', async () => {
		await moveDinner('2026-09-26');

		expect(ensureDay).toHaveBeenCalledWith(plannerId, '2026-09-26');
		expect(vi.mocked(ensureDay).mock.invocationCallOrder[0]).toBeLessThan(
			vi.mocked(writeMealMove).mock.invocationCallOrder[0],
		);
	});

	it('saves nothing when the meal is already on the date', async () => {
		const result = await moveDinner('2026-09-24');

		expect(ensureDay).not.toHaveBeenCalled();
		expect(writeMealMove).not.toHaveBeenCalled();
		expect(result).toEqual({
			ok: true,
			data: { fromDate: '2026-09-24', fromIndex: 1 },
		});
	});

	it('returns Meal not found when no planner holds the meal', async () => {
		vi.mocked(findMeal).mockResolvedValueOnce(undefined);

		const result = await moveDinner('2026-09-25');

		expect(writeMealMove).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns Meal not found when the meal was moved, removed or changed after it was read', async () => {
		vi.mocked(writeMealMove).mockResolvedValueOnce(false);

		const result = await moveDinner('2026-09-25');

		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns Planner not found and moves nothing when the day cannot be made', async () => {
		vi.mocked(ensureDay).mockResolvedValueOnce(false);

		const result = await moveDinner('2026-09-26');

		expect(writeMealMove).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Planner not found' });
	});

	it("invalidates only the planner's calendar", async () => {
		await moveDinner('2026-09-25');

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
	});
});
