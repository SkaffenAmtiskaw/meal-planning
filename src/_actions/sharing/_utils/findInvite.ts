import 'server-only';

import { z } from 'zod';

import { pendingInvites } from '@/_models/database/pendingInvites';
import type { PendingInviteInterface } from '@/_models/sharing';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

type FoundInvite =
	| { type: 'valid' | 'expired'; invite: PendingInviteInterface }
	| { type: 'invalid' };

export const findInvite = async (token: string): Promise<FoundInvite> => {
	// A client can send an object, which MongoDB would read as an operator
	if (!z.string().safeParse(token).success) return { type: 'invalid' };

	const [invite, findError] = await catchify(() =>
		pendingInvites.findOne({ token }),
	);
	if (findError || !invite) {
		if (findError) await reportError(findError);
		return { type: 'invalid' };
	}

	if (invite.expiresAt < new Date()) return { type: 'expired', invite };

	return { type: 'valid', invite };
};
