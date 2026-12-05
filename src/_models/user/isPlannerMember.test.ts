import { describe, expect, it } from 'vitest';

import { isPlannerMember } from './isPlannerMember';
import type { PlannerMembership } from './user.types';

const plannerId = '507f1f77bcf86cd799439011';

const memberships: PlannerMembership[] = [
	{ _id: '1', planner: plannerId, accessLevel: 'read' },
];

describe('isPlannerMember', () => {
	it('is true when a membership is for the planner', () => {
		expect(isPlannerMember(memberships, plannerId)).toBe(true);
	});

	it('is false when no membership is for the planner', () => {
		expect(isPlannerMember(memberships, '507f1f77bcf86cd799439022')).toBe(
			false,
		);
	});
});
