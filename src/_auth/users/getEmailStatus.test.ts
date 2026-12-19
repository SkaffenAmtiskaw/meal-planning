import { afterEach, describe, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';
import { authAdapter } from '@/_auth/_adapter/adapter';

import { getAuthUserEmailStatus } from './getEmailStatus';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

const foundWith = (providerIds: string[]) => ({
	user: { id: 'ba-user-id' },
	accounts: providerIds.map((providerId) => ({ providerId })),
});

describe('getAuthUserEmailStatus', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('returns "new" when no user has the email', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(null);

		const result = await getAuthUserEmailStatus(auth, 'unknown@example.com');

		expect(result).toBe('new');
		expect(authAdapter).toHaveBeenCalledWith(auth);
		expect(adapter.findUserByEmail).toHaveBeenCalledWith('unknown@example.com');
	});

	test('returns "has-password" when one of the accounts is a credential account', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(
			foundWith(['google', 'credential']),
		);

		const result = await getAuthUserEmailStatus(auth, 'user@example.com');

		expect(result).toBe('has-password');
	});

	test('returns "social-only" when the user has no credential account', async () => {
		adapter.findUserByEmail.mockResolvedValueOnce(foundWith(['google']));

		const result = await getAuthUserEmailStatus(auth, 'google@example.com');

		expect(result).toBe('social-only');
	});
});
