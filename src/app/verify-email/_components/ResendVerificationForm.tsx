'use client';

import { useState } from 'react';

import { Alert, Button, Stack, TextInput } from '@mantine/core';

import { useSendVerificationEmail } from '../../_hooks/useSendVerificationEmail/useSendVerificationEmail';

export const ResendVerificationForm = () => {
	const [email, setEmail] = useState('');
	const [sent, setSent] = useState(false);
	const { send, error } = useSendVerificationEmail();

	const handleResend = async () => setSent(await send(email));

	if (sent) {
		return (
			<Alert color="green" data-testid="resend-success-alert">
				Verification email sent — check your inbox.
			</Alert>
		);
	}

	return (
		<Stack>
			<TextInput
				data-testid="resend-email-input"
				type="email"
				label="Email"
				placeholder="you@example.com"
				value={email}
				onChange={(e) => setEmail(e.currentTarget.value)}
			/>
			{error && (
				<Alert color="red" data-testid="resend-error-alert">
					{error}
				</Alert>
			)}
			<Button data-testid="resend-button" onClick={handleResend}>
				Resend verification email
			</Button>
		</Stack>
	);
};
