import { cache } from 'react';

import { getUser } from '@/_actions/user';
import { isNoSessionError } from '@/_actions/user/noSessionError';
import { type AccessLevel, findPlannerMembership } from '@/_models/user';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';
import { catchify } from '@/_utils/catchify';

type UserDocument = Awaited<ReturnType<typeof getUser>>;

type AuthResult =
	| {
			type: 'authorized';
			accessLevel: AccessLevel;
			user: NonNullable<UserDocument>;
	  }
	| { type: 'unauthenticated' }
	| { type: 'unauthorized' }
	| { type: 'error'; error: Error };

const ACCESS_LEVEL_ORDER: Record<AccessLevel, number> = {
	read: 0,
	write: 1,
	admin: 2,
	owner: 3,
};

export const checkAuth = cache(
	async (id: string, required: AccessLevel): Promise<AuthResult> => {
		const [user, error] = await catchify(getUser);

		if (error) {
			await reportUnexpectedError(error);
			return isNoSessionError(error)
				? { type: 'unauthenticated' }
				: { type: 'error', error };
		}

		if (!user) return { type: 'unauthenticated' };

		const membership = findPlannerMembership(user.planners, id);
		if (!membership) return { type: 'unauthorized' };

		if (
			ACCESS_LEVEL_ORDER[membership.accessLevel] < ACCESS_LEVEL_ORDER[required]
		) {
			return { type: 'unauthorized' };
		}

		return { type: 'authorized', accessLevel: membership.accessLevel, user };
	},
);
