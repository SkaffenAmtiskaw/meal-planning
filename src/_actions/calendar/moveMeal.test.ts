import { beforeEach, describe, expect, it, vi } from 'vitest';

import { plannerCache } from '@/_actions/_utils/caches';
import { invalidate } from '@/_actions/_utils/invalidate';
import { checkAuth } from '@/_actions/auth/checkAuth';
import { planners } from '@/_models/database/planners';

import { moveMeal } from './moveMeal';

import { ensureDay } from './_utils/ensureDay';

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
vi.mock('./_utils/ensureDay', () => ({
	ensureDay: vi.fn(async () => true),
}));

const plannerId = '507f1f77bcf86cd799439011';

const meal = (id: string) => ({ _id: id, name: id, dishes: [] });
const dinner = meal('dinner');

// Thursday holds Breakfast, Dinner and Dessert; Friday holds Lunch.
const planner = {
	_id: plannerId,
	calendar: [
		{
			date: '2026-09-24',
			meals: [meal('breakfast'), dinner, meal('dessert')],
		},
		{ date: '2026-09-25', meals: [meal('lunch')] },
	],
};

const moveDinner = (toDate: string, index?: number) =>
	moveMeal({ plannerId, mealId: 'dinner', toDate, index });

const fromThursday = {
	_id: plannerId,
	// The meal as it was read, so a meal changed since, such as by a note saved meanwhile, matches nothing.
	calendar: { $elemMatch: { date: '2026-09-24', meals: dinner } },
};
const filters = (toDate: string) => ({
	arrayFilters: [{ 'from.date': '2026-09-24' }, { 'to.date': toDate }],
});

describe('moveMeal', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(planners.findOne).mockResolvedValue(planner as never);
	});

	it("checks write access to the meal's planner", async () => {
		await moveDinner('2026-09-25');

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it('reads the planner that holds the meal', async () => {
		await moveDinner('2026-09-25');

		expect(planners.findOne).toHaveBeenCalledWith({
			_id: plannerId,
			'calendar.meals._id': 'dinner',
		});
	});

	it('takes the meal off its day and puts it at the end of the new one in one write', async () => {
		const result = await moveDinner('2026-09-25');

		expect(ensureDay).toHaveBeenCalledWith(plannerId, '2026-09-25');
		expect(planners.updateOne).toHaveBeenCalledOnce();
		expect(planners.updateOne).toHaveBeenCalledWith(
			fromThursday,
			{
				$pull: { 'calendar.$[from].meals': { _id: 'dinner' } },
				$push: { 'calendar.$[to].meals': { $each: [dinner] } },
			},
			filters('2026-09-25'),
		);
		expect(result).toEqual({
			ok: true,
			data: { fromDate: '2026-09-24', fromIndex: 1 },
		});
	});

	it('puts the meal at the index it is given', async () => {
		await moveDinner('2026-09-25', 0);

		expect(planners.updateOne).toHaveBeenCalledWith(
			fromThursday,
			{
				$pull: { 'calendar.$[from].meals': { _id: 'dinner' } },
				$push: { 'calendar.$[to].meals': { $each: [dinner], $position: 0 } },
			},
			filters('2026-09-25'),
		);
	});

	it('makes sure a day with no stored day exists before moving onto it', async () => {
		await moveDinner('2026-09-26');

		expect(ensureDay).toHaveBeenCalledWith(plannerId, '2026-09-26');
		expect(vi.mocked(ensureDay).mock.invocationCallOrder[0]).toBeLessThan(
			vi.mocked(planners.updateOne).mock.invocationCallOrder[0],
		);
	});

	it('saves nothing when the meal is already on the date', async () => {
		const result = await moveDinner('2026-09-24');

		expect(ensureDay).not.toHaveBeenCalled();
		expect(planners.updateOne).not.toHaveBeenCalled();
		expect(result).toEqual({
			ok: true,
			data: { fromDate: '2026-09-24', fromIndex: 1 },
		});
	});

	it('returns Meal not found when no planner holds the meal', async () => {
		vi.mocked(planners.findOne).mockResolvedValueOnce(null as never);

		const result = await moveDinner('2026-09-25');

		expect(planners.updateOne).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns Meal not found when the meal was moved, removed or changed after it was read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		const result = await moveDinner('2026-09-25');

		expect(result).toEqual({ ok: false, error: 'Meal not found' });
	});

	it('returns Planner not found and moves nothing when the day cannot be made', async () => {
		vi.mocked(ensureDay).mockResolvedValueOnce(false);

		const result = await moveDinner('2026-09-26');

		expect(planners.updateOne).not.toHaveBeenCalled();
		expect(result).toEqual({ ok: false, error: 'Planner not found' });
	});

	it("invalidates only the planner's calendar", async () => {
		await moveDinner('2026-09-25');

		expect(invalidate).toHaveBeenCalledWith([plannerCache.calendar(plannerId)]);
	});
});
