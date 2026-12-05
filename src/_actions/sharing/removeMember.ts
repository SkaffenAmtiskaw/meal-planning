'use server';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import { findPlannerMembership } from '@/_models/user';

import { removePlannerMembership } from './_utils/removePlannerMembership';

interface RemoveMemberResult {
	ok: boolean;
	error?: string;
}

export const removeMember = async (
	plannerId: string,
	memberEmail: string,
): Promise<RemoveMemberResult> => {
	const authResult = await checkAuth(plannerId, 'admin');

	if (authResult.type !== 'authorized') {
		return { ok: false, error: 'Unauthorized' };
	}

	const targetUser = await users.findOne({ email: memberEmail });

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

	if (targetMembership.accessLevel === 'owner') {
		return { ok: false, error: 'Cannot remove owner' };
	}

	const removalResult = await removePlannerMembership(
		targetUser._id,
		plannerId,
	);

	if (!removalResult.ok) {
		return { ok: false, error: removalResult.error };
	}

	return { ok: true };
};
