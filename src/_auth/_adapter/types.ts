import type { Auth } from 'better-auth';

type AuthContext = Awaited<Auth['$context']>;

/**
 * Only what the auth adapter reads from an auth instance, so the app's own instance and the
 * test-only one in test/auth.ts both fit. The factories and the seed run outside Next.js with the
 * test-only one, so nothing that takes this imports the app's instance or `server-only`.
 */
export type AuthInstance = {
	$context: Promise<{
		internalAdapter: AuthContext['internalAdapter'];
		password: Pick<AuthContext['password'], 'hash'>;
	}>;
};

export type NewAccount = {
	userId: string;
	providerId: string;
	accountId: string;
	password?: string;
};
