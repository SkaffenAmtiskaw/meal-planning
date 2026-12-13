'use server';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import {
	type AccessLevel,
	canGrantAccessLevel,
	canManageMember,
	findPlannerMembership,
} from '@/_models/user';

export const updateMemberAccess = async (
	plannerId: string,
	targetUserEmail: string,
	newAccessLevel: AccessLevel,
): Promise<{ ok: true } | { ok: false; error: string }> => {
	// 1. Validate caller is authenticated and is an owner or admin of this planner
	const authResult = await checkAuth(plannerId, 'admin');
	if (authResult.type !== 'authorized') {
		return { ok: false, error: 'Unauthorized' };
	}

	const callerAccessLevel = authResult.accessLevel;

	// 2. Find target user
	const targetUser = await users.findOne({ email: targetUserEmail });
	if (!targetUser) {
		return { ok: false, error: 'User not found' };
	}

	// 3. Get target's current access level in this planner
	const targetMembership = findPlannerMembership(
		targetUser.planners,
		plannerId,
	);

	if (!targetMembership) {
		return { ok: false, error: 'User is not a member of this planner' };
	}

	// 4. Refuse a member the caller can't manage
	if (
		!canManageMember(
			callerAccessLevel === 'owner',
			targetMembership.accessLevel,
		)
	) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	// 5. Refuse a level the caller can't grant
	if (!canGrantAccessLevel(callerAccessLevel === 'owner', newAccessLevel)) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	// 6. Update the access level
	await users.updateOne(
		{ _id: targetUser._id, 'planners.planner': plannerId },
		{ $set: { 'planners.$.accessLevel': newAccessLevel } },
	);

	return { ok: true };
};
