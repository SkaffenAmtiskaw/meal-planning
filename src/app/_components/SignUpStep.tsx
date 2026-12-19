'use client';

import { useState } from 'react';

import { PasswordInput, TextInput } from '@mantine/core';

import { client } from '@/_auth/client';
import { useAsyncButton } from '@/_hooks';
import { DEFAULT_USER_NAME } from '@/_models/user';

import {
	AuthLayoutAlert,
	AuthLayoutEmailDisplay,
	AuthLayoutFormSection,
	AuthLayoutSubmitButton,
} from './AuthLayout';

import { useSendVerificationEmail } from '../_hooks/useSendVerificationEmail/useSendVerificationEmail';

interface SignUpStepProps {
	email: string;
	onChangeEmail: () => void;
	onSignedUp: (email: string, sent: boolean) => void;
}

export const SignUpStep: React.FC<SignUpStepProps> = ({
	email,
	onChangeEmail,
	onSignedUp,
}) => {
	const [name, setName] = useState('');
	const [password, setPassword] = useState('');
	const { loading, error, run } = useAsyncButton();
	const { send } = useSendVerificationEmail();

	const handleSignUp = () =>
		run(async () => {
			if (password.length < 8) {
				throw new Error('Password must be at least 8 characters');
			}

			const result = await client.signUp.email({
				email,
				password,
				name: name.trim() || DEFAULT_USER_NAME,
			});
			if (result.error) {
				throw new Error(
					result.error.message ?? 'Could not create account. Please try again.',
				);
			}
			onSignedUp(email, await send(email));
		});

	return (
		<>
			<AuthLayoutEmailDisplay
				email={email}
				onChangeEmail={onChangeEmail}
				data-testid="email-display"
			/>
			<AuthLayoutFormSection>
				<TextInput
					data-testid="name-input"
					label="Name (optional)"
					placeholder={DEFAULT_USER_NAME}
					value={name}
					onChange={(e) => setName(e.currentTarget.value)}
					w="100%"
				/>
				<PasswordInput
					data-testid="create-password-input"
					label="Create a password"
					placeholder="At least 8 characters"
					value={password}
					onChange={(e) => setPassword(e.currentTarget.value)}
					w="100%"
				/>
				{error && (
					<AuthLayoutAlert color="red" data-testid="signup-error-alert">
						{error}
					</AuthLayoutAlert>
				)}
				<AuthLayoutSubmitButton
					data-testid="create-account-button"
					loading={loading}
					onClick={handleSignUp}
					type="button"
				>
					Create Account
				</AuthLayoutSubmitButton>
			</AuthLayoutFormSection>
		</>
	);
};
