import 'server-only';

import { pendingInvites } from '@/_models/database/pendingInvites';

import { addPlannerMembership } from './addPlannerMembership';

type RedeemOutcome =
	| { type: 'joined'; plannerId: string }
	| { type: 'unavailable' };

/**
 * Takes a user id rather than reading the session, and isn't a server action, so no browser can
 * redeem an invite for someone else. The invite is claimed before the membership is added, so two
 * joins can't both use it; if the membership write then fails, the invite is gone.
 */
export const redeemInvite = async (
	token: string,
	userId: string,
): Promise<RedeemOutcome> => {
	const invite = await pendingInvites.findOneAndDelete({
		token,
		expiresAt: { $gte: new Date() },
	});
	if (!invite) return { type: 'unavailable' };

	await addPlannerMembership(userId, invite.planner, invite.accessLevel);

	return { type: 'joined', plannerId: invite.planner };
};
