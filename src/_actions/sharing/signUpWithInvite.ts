'use server';

import { isAPIError } from 'better-auth/api';

import { addUser } from '@/_actions/user/addUser';
import { auth } from '@/_auth';
import { deleteAuthUser } from '@/_auth/users';
import { pendingInvites } from '@/_models/database/pendingInvites';
import { DEFAULT_USER_NAME } from '@/_models/user';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

import { findInvite } from './_utils/findInvite';

interface SignUpWithInviteInput {
	token: string;
	password: string;
	name?: string;
}

interface SignUpWithInviteResult {
	success: boolean;
	error?: string;
	redirectUrl?: string;
}

export const signUpWithInvite = async (
	input: SignUpWithInviteInput,
): Promise<SignUpWithInviteResult> => {
	const found = await findInvite(input.token);
	if (found.type !== 'valid') {
		return { success: false, error: 'Invalid or expired invite' };
	}
	const { invite } = found;

	const normalizedName = (input.name || DEFAULT_USER_NAME).trim();

	const [betterAuthUser, createError] = await catchify(() =>
		auth.api.createUser({
			body: {
				email: invite.email,
				password: input.password,
				name: normalizedName,
				data: {
					emailVerified: true,
				},
			},
		}),
	);

	if (createError || !betterAuthUser) {
		// A 4xx APIError is a user error, such as an email that's already registered
		const isUserError = isAPIError(createError) && createError.statusCode < 500;
		if (createError && !isUserError) await reportError(createError);
		return {
			success: false,
			error:
				createError instanceof Error
					? createError.message
					: 'Failed to create user',
		};
	}

	const [, addUserError] = await catchify(() =>
		addUser({
			// An invite can hold capitals, but better-auth stores emails lowercase, and later lookups use the address it stores.
			email: betterAuthUser.user.email,
			plannerId: invite.planner,
			name: normalizedName,
			accessLevel: invite.accessLevel,
		}),
	);

	if (addUserError) {
		await reportError(addUserError);
		const [, rollbackError] = await catchify(() =>
			deleteAuthUser(auth, invite.email),
		);
		if (rollbackError) await reportError(rollbackError);
		return {
			success: false,
			error:
				addUserError instanceof Error
					? addUserError.message
					: 'Failed to add user to planner',
		};
	}

	const [, deleteError] = await catchify(() =>
		pendingInvites.deleteOne({ _id: invite._id }),
	);
	if (deleteError) await reportError(deleteError);

	return {
		success: true,
		redirectUrl: `/?invite_success=true&planner=${invite.planner}`,
	};
};
