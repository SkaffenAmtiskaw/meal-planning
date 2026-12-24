'use server';

import { randomUUID } from 'node:crypto';

import { z } from 'zod';

import { checkAuth } from '@/_actions/auth/checkAuth';
import { type InviteEmailType, sendInviteEmail } from '@/_email';
import { newId } from '@/_models/database/newId';
import { pendingInvites } from '@/_models/database/pendingInvites';
import { planners } from '@/_models/database/planners';
import { users } from '@/_models/database/users';
import {
	type AccessLevel,
	canGrantAccessLevel,
	isPlannerMember,
} from '@/_models/user';
import { reportError } from '@/_reporting/reportError';
import type { ActionResult } from '@/_utils/actionResult';
import { catchify } from '@/_utils/catchify';
import { zId } from '@/_utils/zId';
import { env } from '@/env';

interface InviteUserInput {
	plannerId: string;
	email: string;
	accessLevel?: AccessLevel;
}

interface InviteUserResult {
	inviteId: string;
}

export const inviteUser = async (
	input: InviteUserInput,
): Promise<ActionResult<InviteUserResult>> => {
	const { plannerId, email, accessLevel = 'read' } = input;

	// 1. Validate email format
	const emailResult = z.email().safeParse(email);
	if (!emailResult.success) {
		return { ok: false, error: 'Invalid email format' };
	}

	// better-auth stores emails lowercase, so every check and the saved invite use the address it stores.
	const lowercaseEmail = email.toLowerCase();

	// 2. Verify caller is authenticated and has 'admin' access to the planner
	if (!zId.safeParse(plannerId).success) {
		return { ok: false, error: 'Unauthorized' };
	}

	const [authResult, authError] = await catchify(() =>
		checkAuth(plannerId, 'admin'),
	);

	if (authError || !authResult || authResult.type !== 'authorized') {
		// checkAuth reports its own 'error' result
		if (authError) await reportError(authError);
		return { ok: false, error: 'Unauthorized' };
	}

	if (!canGrantAccessLevel(authResult.accessLevel === 'owner', accessLevel)) {
		return { ok: false, error: 'Insufficient permissions' };
	}

	// 3. Get the caller's user info from auth result
	const callerUser = authResult.user;

	// 4. Check if email is already a member of this planner
	const [existingUser, userError] = await catchify(() =>
		users.findOne({ email: lowercaseEmail }),
	);

	if (userError) {
		await reportError(userError);
		return { ok: false, error: userError.message };
	}

	const isMember =
		!!existingUser && isPlannerMember(existingUser.planners, plannerId);

	if (isMember) {
		return { ok: false, error: 'User is already a member' };
	}

	// 5. Check if there's already a pending invite for this email/planner combo
	const [existingInvite, inviteError] = await catchify(() =>
		pendingInvites.findOne({
			email: lowercaseEmail,
			planner: plannerId,
		}),
	);

	if (inviteError) {
		await reportError(inviteError);
		return { ok: false, error: inviteError.message };
	}

	if (existingInvite) {
		return { ok: false, error: 'Pending invite already exists' };
	}

	// 6. Generate secure token using crypto.randomUUID()
	const token = randomUUID();

	// 7. Set expiration to 7 days from now
	const expiresAt = new Date();
	expiresAt.setDate(expiresAt.getDate() + 7);

	// 8. Fetch planner to get the name
	const [planner, plannerError] = await catchify(() =>
		planners.findOne({ _id: plannerId }),
	);

	if (plannerError) {
		await reportError(plannerError);
		return { ok: false, error: plannerError.message };
	}

	const plannerName = planner?.name ?? 'Meal Planner';

	// 9. Determine email type and URL based on whether user exists
	const emailType: InviteEmailType = existingUser
		? 'existing_user'
		: 'new_user';

	// 10. Different URLs for new vs existing users
	// New users go to /invite for registration flow
	// Existing users go to / to handle invite in-app
	const acceptUrl = existingUser
		? `${env.BETTER_AUTH_URL}/`
		: `${env.BETTER_AUTH_URL}/invite?token=${token}`;

	// 11. Send before saving, so a failed send leaves no pending invite to block a retry
	const [, emailError] = await catchify(() =>
		sendInviteEmail({
			email: lowercaseEmail,
			plannerName,
			inviterName: callerUser.name || 'Someone',
			acceptUrl,
			type: emailType,
		}),
	);

	if (emailError) {
		await reportError(emailError);
		return {
			ok: false,
			error: "We couldn't send the invitation email. Please try again.",
		};
	}

	// 12. Create PendingInvite document
	const inviteId = newId();
	const [, createError] = await catchify(() =>
		pendingInvites.insertOne({
			_id: inviteId,
			email: lowercaseEmail,
			planner: plannerId,
			invitedBy: callerUser._id,
			accessLevel,
			token,
			expiresAt,
		}),
	);

	if (createError) {
		await reportError(createError);
		return { ok: false, error: createError.message };
	}

	// 13. Return success with inviteId
	return { ok: true, data: { inviteId } };
};
