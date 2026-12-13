'use server';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import {
	type AccessLevel,
	canGrantAccessLevel,
	canManageMember,
	findPlannerMembership,
} from '@/_models/user';
import type { ActionResult } from '@/_utils/actionResult';

export const updateMemberAccess = async (
	plannerId: string,
	targetUserEmail: string,
	newAccessLevel: AccessLevel,
): Promise<ActionResult> => {
	const authResult = await checkAuth(plannerId, 'admin');
	if (authResult.type !== 'authorized') {
		return { ok: false, error: 'Unauthorized' };
	}

	const callerIsOwner = authResult.accessLevel === 'owner';

	const targetUser = await users.findOne({ email: targetUserEmail });
	if (!targetUser) {
		return { ok: false, error: 'User not found' };
	}

	const targetMembership = findPlannerMembership(
		targetUser.planners,
		plannerId,
	);

	if (!targetMembership) {
		return { ok: false, error: 'User is not a member of this planner' };
	}

	if (!canManageMember(callerIsOwner, targetMembership.accessLevel)) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	if (!canGrantAccessLevel(callerIsOwner, newAccessLevel)) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	await users.updateOne(
		{ _id: targetUser._id, 'planners.planner': plannerId },
		{ $set: { 'planners.$.accessLevel': newAccessLevel } },
	);

	return { ok: true, data: undefined };
};
