import { describe, expect, it, vi } from 'vitest';

import { users } from '@/_models/database/users';

import { addPlannerMembership } from './addPlannerMembership';

vi.mock(
	'@/_models/database/newId',
	async () => await import('#mocks/@/_models/database/newId'),
);
vi.mock(
	'@/_models/database/users',
	async () => await import('#mocks/@/_models/database/users'),
);

describe('addPlannerMembership', () => {
	it('pushes a new membership onto a user who is not yet a member', async () => {
		await addPlannerMembership('user-1', 'planner-1', 'write');

		expect(users.updateOne).toHaveBeenCalledWith(
			{ _id: 'user-1', 'planners.planner': { $ne: 'planner-1' } },
			{
				$push: {
					planners: {
						_id: 'new-id',
						planner: 'planner-1',
						accessLevel: 'write',
					},
				},
			},
		);
	});
});
