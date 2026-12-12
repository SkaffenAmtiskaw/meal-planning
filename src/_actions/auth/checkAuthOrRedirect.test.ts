import { beforeEach, describe, expect, it, vi } from 'vitest';

import { redirect } from 'next/navigation';

import { checkAuth } from '@/_actions/auth/checkAuth';

import { checkAuthOrRedirect } from './checkAuthOrRedirect';

vi.mock(
	'@/_actions/auth/checkAuth',
	async () => await import('#mocks/@/_actions/auth/checkAuth'),
);
vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));

const plannerId = '507f1f77bcf86cd799439011';

describe('checkAuthOrRedirect', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('checks the planner at the level asked for', async () => {
		await checkAuthOrRedirect(plannerId, 'write');

		expect(checkAuth).toHaveBeenCalledWith(plannerId, 'write');
	});

	it('redirects to / when the caller is signed out', async () => {
		vi.mocked(checkAuth).mockResolvedValueOnce({ type: 'unauthenticated' });

		await expect(checkAuthOrRedirect(plannerId, 'write')).rejects.toThrow(
			'NEXT_REDIRECT',
		);
		expect(redirect).toHaveBeenCalledWith('/');
	});

	it.each([
		{ type: 'unauthorized' as const },
		{ type: 'error' as const, error: new Error('Database down') },
	])('returns the $type result as is, without redirecting', async (auth) => {
		vi.mocked(checkAuth).mockResolvedValueOnce(auth);

		expect(await checkAuthOrRedirect(plannerId, 'write')).toBe(auth);
		expect(redirect).not.toHaveBeenCalled();
	});

	it('returns the authorized result as is', async () => {
		const auth = await checkAuth(plannerId, 'write');
		vi.mocked(checkAuth).mockResolvedValueOnce(auth);

		expect(await checkAuthOrRedirect(plannerId, 'write')).toBe(auth);
	});
});
