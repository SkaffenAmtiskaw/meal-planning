import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

export const linkAuthUserAccount = async (
	auth: AuthInstance,
	account: { userId: string; providerId: string; accountId: string },
) => {
	const adapter = await authAdapter(auth);
	await adapter.linkAccount(account);
};
