import type { PlannerMembership } from './user.types';

export const findPlannerMembership = (
	memberships: PlannerMembership[],
	plannerId: string,
): PlannerMembership | undefined =>
	memberships.find(({ planner }) => planner === plannerId);
