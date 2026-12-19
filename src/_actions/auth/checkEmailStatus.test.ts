import { expect, test, vi } from 'vitest';

import { auth } from '@/_auth';
import { getAuthUserEmailStatus } from '@/_auth/users';

import { checkEmailStatus } from './checkEmailStatus';

vi.mock('@/_auth', () => ({ auth: {} }));

vi.mock('@/_auth/users', async () => await import('#mocks/@/_auth/users'));

test("checkEmailStatus returns the email's status from the app's auth instance", async () => {
	vi.mocked(getAuthUserEmailStatus).mockResolvedValueOnce('has-password');

	const result = await checkEmailStatus('user@example.com');

	expect(result).toBe('has-password');
	expect(getAuthUserEmailStatus).toHaveBeenCalledWith(auth, 'user@example.com');
});
