import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { client } from '@/_auth/client';

import { SignUpStep } from './SignUpStep';

import { useSendVerificationEmail } from '../_hooks/useSendVerificationEmail/useSendVerificationEmail';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('./AuthLayout', () => ({
	AuthLayoutEmailDisplay: vi.fn(),
	AuthLayoutFormSection: vi.fn(({ children }) => <div>{children}</div>),
	AuthLayoutSubmitButton: vi.fn(({ children, onClick, ...props }) => (
		<button type="button" data-testid={props['data-testid']} onClick={onClick}>
			{children}
		</button>
	)),
	AuthLayoutAlert: vi.fn(({ children, ...props }) => (
		<div role="alert" data-testid={props['data-testid']}>
			{children}
		</div>
	)),
}));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

vi.mock(
	'../_hooks/useSendVerificationEmail/useSendVerificationEmail',
	async () =>
		await import(
			'#mocks/@/app/_hooks/useSendVerificationEmail/useSendVerificationEmail'
		),
);

const onSignedUp = vi.fn();

const renderStep = () =>
	render(
		<SignUpStep
			email="new@example.com"
			onChangeEmail={vi.fn()}
			onSignedUp={onSignedUp}
		/>,
	);

const submit = ({ name, password }: { name?: string; password: string }) => {
	if (name) {
		fireEvent.change(screen.getByTestId('name-input'), {
			target: { value: name },
		});
	}
	fireEvent.change(screen.getByTestId('create-password-input'), {
		target: { value: password },
	});
	fireEvent.click(screen.getByTestId('create-account-button'));
};

describe('SignUpStep', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it.each([
		{ result: 'sent', sent: true },
		{ result: 'not sent', sent: false },
	])('creates the account and sends its verification email, then tells onSignedUp it was $result', async ({
		sent,
	}) => {
		const { send } = vi.mocked(useSendVerificationEmail)();
		vi.mocked(send).mockResolvedValueOnce(sent);
		renderStep();

		submit({ name: ' Test User ', password: 'password123' });

		expect(client.signUp.email).toHaveBeenCalledWith({
			email: 'new@example.com',
			password: 'password123',
			name: 'Test User',
		});
		await waitFor(() => {
			expect(onSignedUp).toHaveBeenCalledWith('new@example.com', sent);
		});
		expect(send).toHaveBeenCalledWith('new@example.com');
	});

	it('defaults name to "New User" when empty', () => {
		renderStep();

		submit({ password: 'password123' });

		expect(client.signUp.email).toHaveBeenCalledWith(
			expect.objectContaining({ name: 'New User' }),
		);
	});

	it('displays error when password < 8 chars', async () => {
		renderStep();

		submit({ password: 'short' });

		await waitFor(() => {
			expect(screen.getByTestId('signup-error-alert').textContent).toBe(
				'Password must be at least 8 characters',
			);
		});
		expect(client.signUp.email).not.toHaveBeenCalled();
	});

	it.each([
		{
			shown: "the refusal's message",
			message: 'Email already in use',
			error: 'Email already in use',
		},
		{
			shown: 'a default message when the refusal has none',
			message: undefined,
			error: 'Could not create account. Please try again.',
		},
	])('displays $shown when sign up fails, and stays on the step', async ({
		message,
		error,
	}) => {
		vi.mocked(client.signUp.email).mockResolvedValueOnce({
			data: null,
			error: { message },
		});
		renderStep();

		submit({ password: 'password123' });

		await waitFor(() => {
			expect(screen.getByTestId('signup-error-alert').textContent).toBe(error);
		});
		expect(onSignedUp).not.toHaveBeenCalled();
	});
});
