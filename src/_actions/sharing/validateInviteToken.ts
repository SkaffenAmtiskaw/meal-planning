'use server';

import { planners } from '@/_models/database/planners';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

import { findInvite } from './_utils/findInvite';

interface ValidateInviteTokenResult {
	valid: boolean;
	email?: string;
	plannerName?: string;
	reason?: 'expired' | 'invalid';
}

export const validateInviteToken = async (
	token: string,
): Promise<ValidateInviteTokenResult> => {
	const found = await findInvite(token);
	if (found.status === 'invalid') return { valid: false, reason: 'invalid' };
	const { invite } = found;
	if (found.status === 'expired')
		return { valid: false, reason: 'expired', email: invite.email };

	const [planner, plannerError] = await catchify(() =>
		planners.findOne({ _id: invite.planner }),
	);
	if (plannerError) await reportError(plannerError);

	return {
		valid: true,
		email: invite.email,
		plannerName: planner?.name ?? 'Meal Planner',
	};
};
