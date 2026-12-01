import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { writeMealMove } from './writeMealMove';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);

const plannerId = '507f1f77bcf86cd799439011';

const dinner = { _id: 'dinner', name: 'Dinner', dishes: [] };
const renamed = { ...dinner, name: 'Supper' };
const found = {
	day: { date: '2026-09-24', meals: [dinner] },
	index: 0,
	meal: dinner,
};

const fromThursday = {
	_id: plannerId,
	// The meal as it was read, so a meal changed since, such as by a note saved meanwhile, matches nothing.
	calendar: { $elemMatch: { date: '2026-09-24', meals: dinner } },
};
const filters = {
	arrayFilters: [{ 'from.date': '2026-09-24' }, { 'to.date': '2026-09-25' }],
};

describe('writeMealMove', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('takes the meal as read off its day and puts the meal to write at the end of the new one, in one write', async () => {
		await writeMealMove(plannerId, found, renamed, '2026-09-25');

		expect(planners.updateOne).toHaveBeenCalledOnce();
		expect(planners.updateOne).toHaveBeenCalledWith(
			fromThursday,
			{
				$pull: { 'calendar.$[from].meals': { _id: 'dinner' } },
				$push: { 'calendar.$[to].meals': { $each: [renamed] } },
			},
			filters,
		);
	});

	it('puts the meal at the position it is given', async () => {
		await writeMealMove(plannerId, found, dinner, '2026-09-25', 0);

		expect(planners.updateOne).toHaveBeenCalledWith(
			fromThursday,
			{
				$pull: { 'calendar.$[from].meals': { _id: 'dinner' } },
				$push: { 'calendar.$[to].meals': { $each: [dinner], $position: 0 } },
			},
			filters,
		);
	});

	it('resolves to true when the meal was still as read', async () => {
		expect(await writeMealMove(plannerId, found, dinner, '2026-09-25')).toBe(
			true,
		);
	});

	it('resolves to false when the meal was moved, removed or changed after it was read', async () => {
		vi.mocked(planners.updateOne).mockResolvedValueOnce({
			matchedCount: 0,
		} as never);

		expect(await writeMealMove(plannerId, found, dinner, '2026-09-25')).toBe(
			false,
		);
	});
});
