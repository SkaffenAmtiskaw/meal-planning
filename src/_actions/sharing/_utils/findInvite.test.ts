import { beforeEach, describe, expect, it, vi } from 'vitest';

import { pendingInvites } from '@/_models/database/pendingInvites';
import { reportError } from '@/_reporting/reportError';

import { findInvite } from './findInvite';

vi.mock(
	'@/_models/database/pendingInvites',
	async () => await import('#mocks/@/_models/database/pendingInvites'),
);
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('findInvite', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('returns the invite when it has not expired', async () => {
		const invite = { _id: 'invite-1', expiresAt: new Date(Date.now() + 1000) };
		vi.mocked(pendingInvites.findOne).mockResolvedValueOnce(invite as never);

		const result = await findInvite('token-1');

		expect(pendingInvites.findOne).toHaveBeenCalledWith({ token: 'token-1' });
		expect(result).toEqual({ status: 'valid', invite });
	});

	it('returns the invite as expired once its expiry has passed', async () => {
		const invite = { _id: 'invite-1', expiresAt: new Date(Date.now() - 1000) };
		vi.mocked(pendingInvites.findOne).mockResolvedValueOnce(invite as never);

		const result = await findInvite('token-1');

		expect(result).toEqual({ status: 'expired', invite });
		expect(pendingInvites.deleteOne).not.toHaveBeenCalled();
	});

	it('returns invalid when no invite has the token', async () => {
		vi.mocked(pendingInvites.findOne).mockResolvedValueOnce(null);

		const result = await findInvite('token-1');

		expect(result).toEqual({ status: 'invalid' });
		expect(reportError).not.toHaveBeenCalled();
	});

	it('returns invalid without a query for a token that is not a string', async () => {
		const result = await findInvite({ $ne: null } as unknown as string);

		expect(pendingInvites.findOne).not.toHaveBeenCalled();
		expect(result).toEqual({ status: 'invalid' });
	});

	it('returns invalid and reports when the query fails', async () => {
		const error = new Error('DB Error');
		vi.mocked(pendingInvites.findOne).mockRejectedValueOnce(error);

		const result = await findInvite('token-1');

		expect(result).toEqual({ status: 'invalid' });
		expect(reportError).toHaveBeenCalledWith(error);
	});
});
