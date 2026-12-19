import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { ResendVerificationForm } from './ResendVerificationForm';

import { useSendVerificationEmail } from '../../_hooks/useSendVerificationEmail/useSendVerificationEmail';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock(
	'../../_hooks/useSendVerificationEmail/useSendVerificationEmail',
	async () =>
		await import(
			'#mocks/@/app/_hooks/useSendVerificationEmail/useSendVerificationEmail'
		),
);

describe('ResendVerificationForm', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	test('clicking resend sends to the entered email', () => {
		render(<ResendVerificationForm />);

		fireEvent.change(screen.getByTestId('resend-email-input'), {
			target: { value: 'user@example.com' },
		});
		fireEvent.click(screen.getByTestId('resend-button'));

		const { send } = vi.mocked(useSendVerificationEmail)();
		expect(send).toHaveBeenCalledWith('user@example.com');
	});

	test('shows success alert in place of the form after successful resend', async () => {
		render(<ResendVerificationForm />);

		fireEvent.click(screen.getByTestId('resend-button'));

		await waitFor(() => {
			expect(screen.getByTestId('resend-success-alert')).toBeDefined();
		});
		expect(screen.queryByTestId('resend-button')).toBeNull();
	});

	test('shows the error and keeps the form when resend fails', async () => {
		const { send } = vi.mocked(useSendVerificationEmail)();
		vi.mocked(send).mockResolvedValueOnce(false);
		vi.mocked(useSendVerificationEmail).mockReturnValue({
			send,
			loading: false,
			error: 'User not found',
		});

		render(<ResendVerificationForm />);

		fireEvent.click(screen.getByTestId('resend-button'));
		await waitFor(() => expect(send).toHaveResolvedWith(false));

		expect(screen.getByTestId('resend-error-alert').textContent).toBe(
			'User not found',
		);
		expect(screen.queryByTestId('resend-success-alert')).toBeNull();
		expect(screen.getByTestId('resend-button')).toBeDefined();
	});
});
