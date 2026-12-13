'use server';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import {
	type AccessLevel,
	findPlannerMembership,
	getAvailableAccessLevels,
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

	const targetCurrentAccess = targetMembership.accessLevel;

	// 4. Cannot change owner's access
	if (targetCurrentAccess === 'owner') {
		return { ok: false, error: 'Cannot change owner access' };
	}

	// 5. Admin cannot change other admins (only owner can)
	if (callerAccessLevel === 'admin' && targetCurrentAccess === 'admin') {
		return { ok: false, error: 'Admins cannot modify other admins' };
	}

	// 6. The browser can send any level, so refuse one the settings screen wouldn't offer the caller
	if (
		!getAvailableAccessLevels(callerAccessLevel === 'owner').includes(
			newAccessLevel,
		)
	) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	// 7. Update the access level
	await users.updateOne(
		{ _id: targetUser._id, 'planners.planner': plannerId },
		{ $set: { 'planners.$.accessLevel': newAccessLevel } },
	);

	return { ok: true };
};
