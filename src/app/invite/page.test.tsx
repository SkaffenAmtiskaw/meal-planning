import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { validateInviteToken } from '@/_actions/sharing/validateInviteToken';

import Page from './page';

import { SignedOutInviteView } from './_components/SignedOutInviteView';

vi.mock('@/_actions/sharing/validateInviteToken', () => ({
	validateInviteToken: vi.fn(),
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

	it('shows the sign-up view for a valid invite', async () => {
		vi.mocked(validateInviteToken).mockResolvedValue({
			type: 'valid',
			email: 'test@example.com',
			plannerId: '507f1f77bcf86cd799439011',
			plannerName: 'Test Planner',
		});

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
	});

	it('shows the expired view for an expired invite', async () => {
		vi.mocked(validateInviteToken).mockResolvedValue({
			type: 'expired',
			email: 'expired@example.com',
		});

		await renderPage({ token: 'expired-token' });

		expect(screen.getByTestId('expired-invite-view')).toBeDefined();
	});

	it('shows the invalid view for an invalid invite', async () => {
		await renderPage({ token: 'invalid-token' });

		expect(screen.getByTestId('invalid-invite-view')).toBeDefined();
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
