import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance, NewAccount } from '../_adapter/types';

export const linkAuthUserAccount = async (
	auth: AuthInstance,
	account: NewAccount,
) => {
	const adapter = await authAdapter(auth);
	await adapter.linkAccount(account);
};
