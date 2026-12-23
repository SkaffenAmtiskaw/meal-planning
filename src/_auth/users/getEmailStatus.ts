import { PASSWORD_PROVIDER_ID } from './_constants';

import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

type EmailStatus = 'new' | 'has-password' | 'no-password';

export const getAuthUserEmailStatus = async (
	auth: AuthInstance,
	email: string,
): Promise<EmailStatus> => {
	const adapter = await authAdapter(auth);
	const found = await adapter.findUserByEmail(email);
	if (!found) return 'new';

	const hasPassword = found.accounts.some(
		({ providerId }) => providerId === PASSWORD_PROVIDER_ID,
	);
	return hasPassword ? 'has-password' : 'no-password';
};
