import 'server-only';

import { newId } from '@/_models/database/newId';
import { users } from '@/_models/database/users';
import type { AccessLevel, PlannerMembership } from '@/_models/user';

/**
 * Leaves a user who's already a member as they are, so a second join gives no second membership.
 * Throws on a failed write, so the calling action reports it once.
 */
export const addPlannerMembership = async (
	userId: string,
	plannerId: string,
	accessLevel: AccessLevel,
): Promise<void> => {
	const membership: PlannerMembership = {
		_id: newId(),
		planner: plannerId,
		accessLevel,
	};
	await users.updateOne(
		{ _id: userId, 'planners.planner': { $ne: plannerId } },
		{ $push: { planners: membership } },
	);
};
