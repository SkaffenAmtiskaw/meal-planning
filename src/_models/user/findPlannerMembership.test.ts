import { describe, expect, it } from 'vitest';

import { findPlannerMembership } from './findPlannerMembership';
import type { PlannerMembership } from './user.types';

const plannerId = '507f1f77bcf86cd799439011';
const otherPlannerId = '507f1f77bcf86cd799439022';

const memberships: PlannerMembership[] = [
	{ _id: '1', planner: otherPlannerId, accessLevel: 'owner' },
	{ _id: '2', planner: plannerId, accessLevel: 'write' },
];

describe('findPlannerMembership', () => {
	it("returns the membership for the planner's id", () => {
		expect(findPlannerMembership(memberships, plannerId)).toBe(memberships[1]);
	});

	it('returns undefined when no membership is for the planner', () => {
		expect(
			findPlannerMembership(memberships, '507f1f77bcf86cd799439033'),
		).toBeUndefined();
	});
});
