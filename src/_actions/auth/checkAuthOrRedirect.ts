import { redirect } from 'next/navigation';

import type { AccessLevel } from '@/_models/user';

import { checkAuth } from './checkAuth';

/**
 * Checks the signed-in user's access to a planner, as `checkAuth` does, but
 * sends a signed-out caller to sign in rather than returning
 * `unauthenticated`. After sign-in, `/` returns them to their last planner.
 */
export const checkAuthOrRedirect = async (
	id: string,
	required: AccessLevel,
) => {
	const auth = await checkAuth(id, required);
	if (auth.type === 'unauthenticated') redirect('/');
	return auth;
};
