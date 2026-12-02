import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';

import { writeMealRestore } from './writeMealRestore';

vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);

const plannerId = '507f1f77bcf86cd799439011';

const dinner = {
	_id: '507f1f77bcf86cd799439012',
	name: 'Dinner - Meatless',
	dishes: [{ _id: '507f1f77bcf86cd799439013', name: 'Refried Beans' }],
};

describe('writeMealRestore', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('puts the meal on its day at its place, only if no meal in the planner has its id, in one write', async () => {
		await writeMealRestore(plannerId, '2026-09-22', 1, dinner);

		expect(planners.updateOne).toHaveBeenCalledOnce();
		expect(planners.updateOne).toHaveBeenCalledWith(
			{ _id: plannerId, 'calendar.meals._id': { $ne: dinner._id } },
			{
				$push: { 'calendar.$[day].meals': { $each: [dinner], $position: 1 } },
			},
			{ arrayFilters: [{ 'day.date': '2026-09-22' }] },
		);
	});
});
