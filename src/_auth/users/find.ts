import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

export const findAuthUser = async (auth: AuthInstance, email: string) => {
	const adapter = await authAdapter(auth);
	return await adapter.findUserByEmail(email);
};
