import { beforeEach, describe, expect, it, vi } from 'vitest';

import { planners } from '@/_models/database/planners';
import { reportError } from '@/_reporting/reportError';

import { validateInviteToken } from './validateInviteToken';

import { findInvite } from './_utils/findInvite';

vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);
vi.mock(
	'@/_models/database/planners',
	async () => await import('#mocks/@/_models/database/planners'),
);
vi.mock('./_utils/findInvite', () => ({ findInvite: vi.fn() }));

describe('validateInviteToken', () => {
	const invite = {
		_id: 'invite123',
		email: 'test@example.com',
		planner: 'planner123',
		expiresAt: new Date(),
	};

	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('returns invalid without a planner lookup when the invite is invalid', async () => {
		vi.mocked(findInvite).mockResolvedValue({ type: 'invalid' });

		const result = await validateInviteToken('some-token');

		expect(findInvite).toHaveBeenCalledWith('some-token');
		expect(planners.findOne).not.toHaveBeenCalled();
		expect(result).toEqual({ type: 'invalid' });
	});

	it('returns expired with the email when the invite has expired', async () => {
		vi.mocked(findInvite).mockResolvedValue({
			type: 'expired',
			invite: invite as never,
		});

		const result = await validateInviteToken('expired-token');

		expect(planners.findOne).not.toHaveBeenCalled();
		expect(result).toEqual({ type: 'expired', email: 'test@example.com' });
	});

	describe('when the invite is valid', () => {
		beforeEach(() => {
			vi.mocked(findInvite).mockResolvedValue({
				type: 'valid',
				invite: invite as never,
			});
		});

		it('returns valid with the email, planner id and planner name', async () => {
			vi.mocked(planners.findOne).mockResolvedValue({
				name: 'Test Planner',
			} as never);

			const result = await validateInviteToken('valid-token');

			expect(planners.findOne).toHaveBeenCalledWith({ _id: 'planner123' });
			expect(result).toEqual({
				type: 'valid',
				email: 'test@example.com',
				plannerId: 'planner123',
				plannerName: 'Test Planner',
			});
		});

		it('returns valid with default planner name when planner is not found', async () => {
			vi.mocked(planners.findOne).mockResolvedValue(null as never);

			const result = await validateInviteToken('valid-token');

			expect(result).toEqual({
				type: 'valid',
				email: 'test@example.com',
				plannerId: 'planner123',
				plannerName: 'Meal Planner',
			});
		});

		it('returns valid with default planner name, and reports, when planner lookup fails', async () => {
			const error = new Error('DB Error');
			vi.mocked(planners.findOne).mockRejectedValue(error);

			const result = await validateInviteToken('valid-token');

			expect(result).toEqual({
				type: 'valid',
				email: 'test@example.com',
				plannerId: 'planner123',
				plannerName: 'Meal Planner',
			});
			expect(reportError).toHaveBeenCalledWith(error);
		});
	});
});
