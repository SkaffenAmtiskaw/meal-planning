import { describe, expect, test, vi } from 'vitest';

import { makeRefusedSend } from '#builders/resend';
import { mockSend, resendConstructor } from '#mocks/resend';
import { reportError } from '@/_reporting/reportError';

import { sendEmailChangeEmail } from './sendEmailChangeEmail';

vi.mock('resend', async () => await import('#mocks/resend'));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('sendEmailChangeEmail', () => {
	test('initializes Resend with the API key from env', () => {
		expect(resendConstructor).toHaveBeenCalledWith('mock-resend-api-key');
	});

	test('sends email to the new address with the verification url', async () => {
		const newEmail = 'new@example.com';
		const url = 'https://app.example.com/verify-email-change?token=abc123';

		await sendEmailChangeEmail({ newEmail, url });

		expect(mockSend).toHaveBeenCalledWith(
			expect.objectContaining({
				from: 'from@example.com',
				to: newEmail,
				html: expect.stringContaining(url),
			}),
		);
	});

	test('rejects with a ResendError when Resend refuses the send, and leaves reporting to its caller', async () => {
		vi.mocked(reportError).mockClear();
		mockSend.mockResolvedValueOnce(makeRefusedSend());

		await expect(
			sendEmailChangeEmail({
				newEmail: 'new@example.com',
				url: 'https://app.example.com/verify-email-change?token=abc123',
			}),
		).rejects.toMatchObject({
			name: 'ResendError',
			message: 'invalid_api_key: API key is invalid',
		});

		expect(reportError).not.toHaveBeenCalled();
	});
});
