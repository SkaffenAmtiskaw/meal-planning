import { PASSWORD_PROVIDER_ID } from './_constants';

import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

/**
 * A credential account's accountId is its user's id, which is how better-auth's own sign-up stores
 * it and how its password updates find it. Returns false when no user has the email.
 */
export const addAuthUserPassword = async (
	auth: AuthInstance,
	email: string,
	password: string,
) => {
	const adapter = await authAdapter(auth);
	const found = await adapter.findUserByEmail(email);
	if (!found) return false;

	await adapter.linkAccount({
		userId: found.user.id,
		providerId: PASSWORD_PROVIDER_ID,
		accountId: found.user.id,
		password: await adapter.hashPassword(password),
	});
	return true;
};
