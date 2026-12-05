'use server';

import { z } from 'zod';

import { getUser } from '@/_actions/user';
import { reportError } from '@/_reporting/reportError';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';
import type { ActionResult } from '@/_utils/actionResult';
import { catchify } from '@/_utils/catchify';

import type { JoinWithInviteInput, JoinWithInviteResult } from './types';

import { redeemInvite } from './_utils/redeemInvite';

const UNAVAILABLE_MESSAGE =
	'This invite has already been used or has expired. Ask the person who invited you to send a new one.';
const GENERAL_ERROR_MESSAGE =
	'Something went wrong joining the planner. Try again.';

const zInput = z.object({ token: z.string() });

/**
 * Joins as the signed-in account, whatever email the invite was sent to. Every failure comes back
 * as a message, because the caller would otherwise show a thrown error's own text.
 */
export const joinWithInvite = async (
	input: JoinWithInviteInput,
): Promise<ActionResult<JoinWithInviteResult>> => {
	const parsed = zInput.safeParse(input);
	if (!parsed.success) return { ok: false, error: 'Invalid invite' };

	const [user, userError] = await catchify(getUser);
	if (userError) await reportUnexpectedError(userError);
	if (!user) return { ok: false, error: 'Unauthorized' };

	try {
		const outcome = await redeemInvite(parsed.data.token, user._id);
		if (outcome.type === 'unavailable') {
			return { ok: false, error: UNAVAILABLE_MESSAGE };
		}
		return { ok: true, data: { plannerId: outcome.plannerId } };
	} catch (error) {
		await reportError(error);
		return { ok: false, error: GENERAL_ERROR_MESSAGE };
	}
};
