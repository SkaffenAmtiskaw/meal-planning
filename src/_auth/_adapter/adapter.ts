import type { AuthInstance } from './types';

type AuthUser = {
	user: { id: string };
	accounts: { providerId: string }[];
};

type NewAccount = {
	userId: string;
	providerId: string;
	accountId: string;
	password?: string;
};

/**
 * The operations the app needs on better-auth's data, through better-auth's internal adapter. The
 * internal adapter isn't public API, so an upgrade may change it. Its operations take and return the
 * app's own types, holding only what the app reads, so such a change shows up as type errors here.
 */
export const authAdapter = async (auth: AuthInstance) => {
	const { internalAdapter, password } = await auth.$context;

	return {
		findUserByEmail: async (email: string): Promise<AuthUser | null> =>
			await internalAdapter.findUserByEmail(email, { includeAccounts: true }),
		updateUserEmail: async (email: string, newEmail: string) => {
			await internalAdapter.updateUserByEmail(email, { email: newEmail });
		},
		linkAccount: async (account: NewAccount) => {
			await internalAdapter.linkAccount(account);
		},
		// Also removes the user's sessions and accounts.
		deleteUser: async (userId: string) => {
			await internalAdapter.deleteUser(userId);
		},
		hashPassword: async (plain: string): Promise<string> =>
			await password.hash(plain),
	};
};
