import 'server-only';

import { planners } from '@/_models/database/planners';
import { reportError } from '@/_reporting/reportError';
import { catchify } from '@/_utils/catchify';

import { findInvite } from './_utils/findInvite';

type ValidateInviteTokenResult =
	| {
			type: 'valid';
			email: string;
			plannerId: string;
			plannerName: string;
	  }
	| { type: 'expired'; email: string }
	| { type: 'invalid' };

export const validateInviteToken = async (
	token: string,
): Promise<ValidateInviteTokenResult> => {
	const found = await findInvite(token);
	if (found.type === 'invalid') return found;
	const { invite } = found;
	if (found.type === 'expired') return { type: 'expired', email: invite.email };

	const [planner, plannerError] = await catchify(() =>
		planners.findOne({ _id: invite.planner }),
	);
	if (plannerError) await reportError(plannerError);
	if (!planner) return { type: 'invalid' };

	return {
		type: 'valid',
		email: invite.email,
		plannerId: invite.planner,
		plannerName: planner.name,
	};
};
