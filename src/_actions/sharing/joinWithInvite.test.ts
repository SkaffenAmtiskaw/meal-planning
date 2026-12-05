import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getUser } from '@/_actions/user';
import { NO_SESSION_MESSAGE } from '@/_actions/user/noSessionError';
import { reportError } from '@/_reporting/reportError';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';

import { joinWithInvite } from './joinWithInvite';

import { redeemInvite } from './_utils/redeemInvite';

vi.mock('@/_actions/user', async () => await import('#mocks/@/_actions/user'));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);
vi.mock(
	'@/_reporting/reportUnexpectedError',
	async () => await import('#mocks/@/_reporting/reportUnexpectedError'),
);
vi.mock('./_utils/redeemInvite', () => ({
	redeemInvite: vi.fn(async () => ({
		type: 'joined',
		plannerId: 'planner-1',
	})),
}));

describe('joinWithInvite', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('redeems the invite for the signed-in user and returns its planner', async () => {
		const result = await joinWithInvite({ token: 'token-1' });

		expect(redeemInvite).toHaveBeenCalledWith('token-1', 'user-id');
		expect(result).toEqual({ ok: true, data: { plannerId: 'planner-1' } });
	});

	it('refuses a token that is not a string, writing nothing', async () => {
		const result = await joinWithInvite({ token: { $ne: '' } } as never);

		expect(result).toEqual({ ok: false, error: 'Invalid invite' });
		expect(redeemInvite).not.toHaveBeenCalled();
	});

	it('returns Unauthorized with no signed-in user, writing nothing', async () => {
		vi.mocked(getUser).mockResolvedValueOnce(null as never);

		const result = await joinWithInvite({ token: 'token-1' });

		expect(result).toEqual({ ok: false, error: 'Unauthorized' });
		expect(redeemInvite).not.toHaveBeenCalled();
	});

	it('returns Unauthorized when the session fails to read, and passes the error on to be reported', async () => {
		const error = new Error(NO_SESSION_MESSAGE);
		vi.mocked(getUser).mockRejectedValueOnce(error);

		const result = await joinWithInvite({ token: 'token-1' });

		expect(result).toEqual({ ok: false, error: 'Unauthorized' });
		expect(reportUnexpectedError).toHaveBeenCalledWith(error);
		expect(redeemInvite).not.toHaveBeenCalled();
	});

	it('returns the used-or-expired message when the invite is unavailable', async () => {
		vi.mocked(redeemInvite).mockResolvedValueOnce({ type: 'unavailable' });

		const result = await joinWithInvite({ token: 'token-1' });

		expect(result).toEqual({
			ok: false,
			error:
				'This invite has already been used or has expired. Ask the person who invited you to send a new one.',
		});
		expect(reportError).not.toHaveBeenCalled();
	});

	it('returns the general error and reports it when redeeming throws', async () => {
		const error = new Error('Database down');
		vi.mocked(redeemInvite).mockRejectedValueOnce(error);

		const result = await joinWithInvite({ token: 'token-1' });

		expect(result).toEqual({
			ok: false,
			error: 'Something went wrong joining the planner. Try again.',
		});
		expect(reportError).toHaveBeenCalledWith(error);
	});
});
