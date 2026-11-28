import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

export const changeAuthUserEmail = async (
	auth: AuthInstance,
	email: string,
	newEmail: string,
) => {
	const adapter = await authAdapter(auth);
	await adapter.updateUserEmail(email, newEmail);
};
