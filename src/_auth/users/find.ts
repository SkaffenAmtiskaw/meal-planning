import { authAdapter } from '../_adapter/adapter';
import type { AuthInstance } from '../_adapter/types';

export const findAuthUser = async (auth: AuthInstance, email: string) => {
	const adapter = await authAdapter(auth);
	const found = await adapter.findUserByEmail(email);
	return found?.user ?? null;
};
