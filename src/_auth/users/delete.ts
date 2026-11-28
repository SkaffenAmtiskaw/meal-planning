import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

// Also removes the user's sessions and accounts.
export const deleteAuthUser = async (auth: AuthInstance, email: string) => {
	const adapter = await authAdapter(auth);
	const found = await adapter.findUserByEmail(email);
	if (found) await adapter.deleteUser(found.user.id);
};
