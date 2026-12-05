import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { validateInviteToken } from '@/_actions/sharing/validateInviteToken';
import { getUser } from '@/_actions/user';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';

import Page from './page';

import { SignedInInviteCard } from './_components/SignedInInviteCard';
import { SignedOutInviteView } from './_components/SignedOutInviteView';

vi.mock('@/_actions/sharing/validateInviteToken', () => ({
	validateInviteToken: vi.fn(),
}));

vi.mock('@/_actions/user', async () => await import('#mocks/@/_actions/user'));

vi.mock('@/_utils/catchify', { spy: true });

vi.mock(
	'@/_reporting/reportUnexpectedError',
	async () => await import('#mocks/@/_reporting/reportUnexpectedError'),
);

vi.mock('./_components/SignedInInviteCard', () => ({
	SignedInInviteCard: vi.fn(() => <div data-testid="signed-in-invite-card" />),
}));

vi.mock('./_components/SignedOutInviteView', () => ({
	SignedOutInviteView: vi.fn(() => (
		<div data-testid="signed-out-invite-view" />
	)),
}));

vi.mock('./_components/ExpiredInviteView', () => ({
	ExpiredInviteView: vi.fn(() => <div data-testid="expired-invite-view" />),
}));

vi.mock('./_components/InvalidInviteView', () => ({
	InvalidInviteView: vi.fn(() => <div data-testid="invalid-invite-view" />),
}));

vi.mock('../_components/AuthLayout', () => ({
	AuthLayoutRoot: vi.fn(({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	)),
}));

const renderPage = async (searchParams: Record<string, string | string[]>) =>
	render(
		await Page({
			params: Promise.resolve({}),
			searchParams: Promise.resolve(searchParams),
		}),
	);

describe('Invite page', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(validateInviteToken).mockResolvedValue({ type: 'invalid' });
	});

	describe('with a valid invite', () => {
		const validRead = {
			type: 'valid' as const,
			email: 'test@example.com',
			plannerId: '507f1f77bcf86cd799439011',
			plannerName: 'Test Planner',
		};

		beforeEach(() => {
			vi.mocked(validateInviteToken).mockResolvedValue(validRead);
		});

		it('shows the signed-in card when the browser is signed in', async () => {
			const user = await getUser();

			await renderPage({ token: 'valid-token-123' });

			expect(screen.getByTestId('signed-in-invite-card')).toBeDefined();
			expect(SignedInInviteCard).toHaveBeenCalledWith(
				{
					invitedEmail: 'test@example.com',
					plannerId: '507f1f77bcf86cd799439011',
					plannerName: 'Test Planner',
					token: 'valid-token-123',
					user,
				},
				undefined,
			);
		});

		it('shows the sign-up view when the browser is signed out', async () => {
			const error = new Error('No Valid Session');
			vi.mocked(getUser).mockRejectedValueOnce(error);

			await renderPage({ token: 'valid-token-123' });

			expect(screen.getByTestId('signed-out-invite-view')).toBeDefined();
			expect(SignedOutInviteView).toHaveBeenCalledWith(
				{
					email: 'test@example.com',
					plannerName: 'Test Planner',
					token: 'valid-token-123',
				},
				undefined,
			);
			expect(reportUnexpectedError).toHaveBeenCalledWith(error);
		});

		it('shows the sign-up view when the session has no app user', async () => {
			vi.mocked(getUser).mockResolvedValueOnce(null as never);

			await renderPage({ token: 'valid-token-123' });

			expect(screen.getByTestId('signed-out-invite-view')).toBeDefined();
		});
	});

	it('shows the expired view for an expired invite, even when signed in', async () => {
		vi.mocked(validateInviteToken).mockResolvedValue({
			type: 'expired',
			email: 'expired@example.com',
		});

		await renderPage({ token: 'expired-token' });

		expect(screen.getByTestId('expired-invite-view')).toBeDefined();
		expect(SignedInInviteCard).not.toHaveBeenCalled();
	});

	it('shows the invalid view for an invalid invite, even when signed in', async () => {
		await renderPage({ token: 'invalid-token' });

		expect(screen.getByTestId('invalid-invite-view')).toBeDefined();
		expect(SignedInInviteCard).not.toHaveBeenCalled();
	});

	it('validates an empty token when the token is missing', async () => {
		await renderPage({});

		expect(validateInviteToken).toHaveBeenCalledWith('');
	});

	it('validates an empty token when the token is repeated', async () => {
		await renderPage({ token: ['first', 'second'] });

		expect(validateInviteToken).toHaveBeenCalledWith('');
	});
});
