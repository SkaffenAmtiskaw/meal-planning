import 'server-only';

import { pendingInvites } from '@/_models/database/pendingInvites';
import { planners } from '@/_models/database/planners';
import { users } from '@/_models/database/users';
import { reportError } from '@/_reporting/reportError';

import type { UserInvite } from './types';

interface GetUserInvitesResult {
	invites: UserInvite[];
	error?: string;
}

// Main function
export const getUserInvites = async (
	email: string,
): Promise<GetUserInvitesResult> => {
	try {
		// If email is not provided, return error
		if (!email) {
			return { invites: [], error: 'Unauthorized' };
		}

		// Query pending invites for this user's email, sorted by createdAt descending
		const invites = await pendingInvites
			.find({ email })
			.sort({ createdAt: -1 })
			.toArray();

		if (invites.length === 0) return { invites: [] };

		// Load every invite's planner and inviter in one query each
		const plannerIds = [...new Set(invites.map((invite) => invite.planner))];
		const inviterIds = [...new Set(invites.map((invite) => invite.invitedBy))];
		const [foundPlanners, foundInviters] = await Promise.all([
			planners.find({ _id: { $in: plannerIds } }).toArray(),
			users.find({ _id: { $in: inviterIds } }).toArray(),
		]);
		const plannerNames = new Map(
			foundPlanners.map((planner) => [planner._id, planner.name]),
		);
		const inviterNames = new Map(
			foundInviters.map((inviter) => [inviter._id, inviter.name]),
		);

		const userInvites: UserInvite[] = invites.map((invite) => ({
			id: invite._id,
			plannerId: invite.planner,
			plannerName: plannerNames.get(invite.planner) ?? 'Unknown Planner',
			invitedBy: inviterNames.get(invite.invitedBy) ?? 'Unknown User',
			accessLevel: invite.accessLevel,
			invitedAt: invite.createdAt.toISOString(),
			expiresAt: invite.expiresAt.toISOString(),
			token: invite.token,
		}));

		return { invites: userInvites };
	} catch (error) {
		await reportError(error);
		return { invites: [], error: 'Failed to fetch invites' };
	}
};
