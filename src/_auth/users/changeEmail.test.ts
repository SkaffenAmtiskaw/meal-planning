import { afterEach, expect, test, vi } from 'vitest';

import { adapter } from '#mocks/@/_auth/_adapter/adapter';

import { changeAuthUserEmail } from './changeEmail';

vi.mock(
	'@/_auth/_adapter/adapter',
	async () => await import('#mocks/@/_auth/_adapter/adapter'),
);

const auth = {} as never;

afterEach(() => {
	vi.resetAllMocks();
});

test('changeAuthUserEmail updates the user found by the current email', async () => {
	await changeAuthUserEmail(auth, 'old@example.com', 'new@example.com');

	expect(adapter.updateUserEmail).toHaveBeenCalledWith(
		'old@example.com',
		'new@example.com',
	);
});
