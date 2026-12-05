import 'server-only';

import { z } from 'zod';

import { pendingInvites } from '@/_models/database/pendingInvites';
import type { PendingInviteInterface } from '@/_models/sharing';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

type FoundInvite =
	| { status: 'valid' | 'expired'; invite: PendingInviteInterface }
	| { status: 'invalid' };

export const findInvite = async (token: string): Promise<FoundInvite> => {
	// A client can send an object, which MongoDB would read as an operator
	if (!z.string().safeParse(token).success) return { status: 'invalid' };

	const [invite, findError] = await catchify(() =>
		pendingInvites.findOne({ token }),
	);
	if (findError || !invite) {
		if (findError) await reportError(findError);
		return { status: 'invalid' };
	}

	// acceptInvite removes an expired invite, so this read leaves it in place.
	if (invite.expiresAt < new Date()) return { status: 'expired', invite };

	return { status: 'valid', invite };
};
