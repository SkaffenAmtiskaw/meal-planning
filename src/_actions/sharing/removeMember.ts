'use server';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { users } from '@/_models/database/users';
import { canManageMember, findPlannerMembership } from '@/_models/user';
import type { ActionResult } from '@/_utils/actionResult';

import { removePlannerMembership } from './_utils/removePlannerMembership';

export const removeMember = async (
	plannerId: string,
	memberEmail: string,
): Promise<ActionResult> => {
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

	if (
		!canManageMember(
			authResult.accessLevel === 'owner',
			targetMembership.accessLevel,
		)
	) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	const removalResult = await removePlannerMembership(
		targetUser._id,
		plannerId,
	);

	if (!removalResult.ok) {
		return {
			ok: false,
			error: removalResult.error ?? 'Failed to remove member',
		};
	}

	return { ok: true, data: undefined };
};
