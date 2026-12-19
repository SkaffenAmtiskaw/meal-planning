import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmailNotSentStep } from './EmailNotSentStep';

import { useSendVerificationEmail } from '../_hooks/useSendVerificationEmail/useSendVerificationEmail';

vi.mock('./AuthLayout', () => ({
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

vi.mock(
	'../_hooks/useSendVerificationEmail/useSendVerificationEmail',
	async () =>
		await import(
			'#mocks/@/app/_hooks/useSendVerificationEmail/useSendVerificationEmail'
		),
);

const onSent = vi.fn();

describe('EmailNotSentStep', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('sends again to the email, then hands the email to onSent', async () => {
		render(<EmailNotSentStep email="new@example.com" onSent={onSent} />);

		fireEvent.click(screen.getByTestId('send-again-button'));

		const { send } = vi.mocked(useSendVerificationEmail)();
		expect(send).toHaveBeenCalledWith('new@example.com');
		await waitFor(() => {
			expect(onSent).toHaveBeenCalledWith('new@example.com');
		});
		expect(screen.queryByTestId('send-again-error-alert')).toBeNull();
	});

	it('shows the error and stays on the step when the send fails again', async () => {
		const { send } = vi.mocked(useSendVerificationEmail)();
		vi.mocked(send).mockResolvedValueOnce(false);
		vi.mocked(useSendVerificationEmail).mockReturnValue({
			send,
			loading: false,
			error: 'Could not resend',
		});
		render(<EmailNotSentStep email="new@example.com" onSent={onSent} />);

		fireEvent.click(screen.getByTestId('send-again-button'));
		await waitFor(() => expect(send).toHaveResolvedWith(false));

		expect(screen.getByTestId('send-again-error-alert').textContent).toBe(
			'Could not resend',
		);
		expect(onSent).not.toHaveBeenCalled();
	});
});
