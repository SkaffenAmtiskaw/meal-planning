'use server';

import { randomBytes } from 'node:crypto';

import { headers } from 'next/headers';

import { z } from 'zod';

import { auth } from '@/_auth';
import { findAuthUser } from '@/_auth/users';
import { sendEmailChangeEmail } from '@/_email';
import { users } from '@/_models/database/users';
import { reportError } from '@/_reporting/reportError';
import type { ActionResult } from '@/_utils/actionResult';
import { catchify } from '@/_utils/catchify';
import { env } from '@/env';

const EXPIRY_MS = 24 * 60 * 60 * 1000;

export const requestEmailChange = async (
	newEmail: string,
): Promise<ActionResult<{ hadPreviousRequest: boolean }>> => {
	const session = await auth.api.getSession({ headers: await headers() });
	if (!session) return { ok: false, error: 'Not authenticated.' };

	const currentEmail = session.user.email;

	const parsed = z.email().safeParse(newEmail);
	if (!parsed.success)
		return { ok: false, error: 'Please enter a valid email address.' };

	// better-auth stores emails lowercase, so every check and the stored change use the address it will store.
	const lowercaseEmail = newEmail.toLowerCase();

	if (lowercaseEmail === currentEmail)
		return {
			ok: false,
			error: 'New email must be different from your current email.',
		};

	if (await findAuthUser(auth, lowercaseEmail))
		return { ok: false, error: 'An account with that email already exists.' };

	const user = await users.findOne({ email: currentEmail });
	if (!user) return { ok: false, error: 'User not found.' };

	const hadPreviousRequest = !!user.pendingEmailChange;

	const token = randomBytes(32).toString('hex');
	const expiresAt = new Date(Date.now() + EXPIRY_MS);

	// Sent before the change is stored, so a failed send leaves no pending change behind.
	const url = `${env.BETTER_AUTH_URL}/verify-email-change?token=${token}`;
	const [, sendError] = await catchify(() =>
		sendEmailChangeEmail({ newEmail: lowercaseEmail, url }),
	);

	if (sendError) {
		await reportError(sendError);
		return {
			ok: false,
			error: "We couldn't send the confirmation email. Please try again.",
		};
	}

	await users.updateOne(
		{ email: currentEmail },
		{
			$set: {
				pendingEmailChange: { email: lowercaseEmail, token, expiresAt },
			},
		},
	);

	return { ok: true, data: { hadPreviousRequest } };
};
