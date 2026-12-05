import { findPlannerMembership } from './findPlannerMembership';
import type { PlannerMembership } from './user.types';

export const isPlannerMember = (
	memberships: PlannerMembership[],
	plannerId: string,
): boolean => findPlannerMembership(memberships, plannerId) !== undefined;
