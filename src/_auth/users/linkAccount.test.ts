import { afterEach, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';

import { linkAuthUserAccount } from './linkAccount';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

afterEach(() => {
	vi.resetAllMocks();
});

test('linkAuthUserAccount links the account it is given', async () => {
	const account = {
		userId: 'ba-user-id',
		providerId: 'google',
		accountId: 'google-id',
	};

	await linkAuthUserAccount(auth, account);

	expect(adapter.linkAccount).toHaveBeenCalledWith(account);
});
