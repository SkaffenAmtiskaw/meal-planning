'use client';

import { useState } from 'react';

import { Button, PasswordInput, TextInput } from '@mantine/core';

import { client } from '@/_auth/client';
import { GoogleLogoSVG } from '@/_components/GoogleLogoSVG';
import { useAsyncButton } from '@/_hooks';

import {
	AuthLayoutAlert,
	AuthLayoutDivider,
	AuthLayoutEmailDisplay,
	AuthLayoutFooter,
	AuthLayoutFormSection,
	AuthLayoutSocialSection,
	AuthLayoutSubmitButton,
} from './AuthLayout';
import { EmailNotSentStep } from './EmailNotSentStep';
import { SignUpStep } from './SignUpStep';
import './GoogleButton.css';

type Step =
	| { type: 'idle' }
	| { type: 'new'; email: string }
	| { type: 'has-password'; email: string }
	| { type: 'social-only'; email: string }
	| { type: 'email-sent'; email: string }
	| { type: 'email-not-sent'; email: string }
	| { type: 'forgot-password-sent'; email: string };

export const SignInFlow: React.FC = () => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [step, setStep] = useState<Step>({ type: 'idle' });

	const continueBtn = useAsyncButton();
	const googleBtn = useAsyncButton();
	const signInBtn = useAsyncButton();
	const forgotPasswordBtn = useAsyncButton();

	const signInWithGoogle = () =>
		googleBtn.run(async () => {
			await client.signIn.social({ provider: 'google' });
		});

	const handleContinue = () =>
		continueBtn.run(async () => {
			const result = await client.checkEmailStatus({ email });
			if (result.error) {
				throw new Error(
					result.error.message ??
						'Could not check this email. Please try again.',
				);
			}
			setStep({ type: result.data.status, email });
		});

	const handleSignIn = () =>
		signInBtn.run(async () => {
			const result = await client.signIn.email({
				email,
				password,
				callbackURL: '/',
			});
			if (result.error) {
				throw new Error(
					result.error.message ?? 'Invalid password. Please try again.',
				);
			}
		});

	const handleForgotPassword = (emailToReset: string) =>
		forgotPasswordBtn.run(async () => {
			const result = await client.requestPasswordReset({
				email: emailToReset,
				redirectTo: '/reset-password',
			});
			if (result.error) {
				throw new Error(
					result.error.message ??
						'Could not send reset email. Please try again.',
				);
			}
			setStep({ type: 'forgot-password-sent', email: emailToReset });
		});

	const resetToIdle = () => {
		setStep({ type: 'idle' });
		setPassword('');
	};

	const renderContent = () => {
		switch (step.type) {
			case 'idle':
				return (
					<>
						<AuthLayoutSocialSection>
							<Button
								data-testid="google-sign-in-button"
								leftSection={<GoogleLogoSVG size={20} />}
								loading={googleBtn.loading}
								onClick={signInWithGoogle}
								fullWidth
								className="google-sign-in-button"
							>
								Sign in with Google
							</Button>
						</AuthLayoutSocialSection>

						<AuthLayoutDivider label="or sign in with email" />

						<AuthLayoutFormSection>
							<TextInput
								data-testid="email-input"
								type="email"
								label="Email"
								placeholder="you@example.com"
								value={email}
								onChange={(e) => setEmail(e.currentTarget.value)}
								w="100%"
							/>
							{continueBtn.error && (
								<AuthLayoutAlert color="red" data-testid="continue-error-alert">
									{continueBtn.error}
								</AuthLayoutAlert>
							)}
							<AuthLayoutSubmitButton
								data-testid="continue-button"
								loading={continueBtn.loading}
								onClick={handleContinue}
								type="button"
							>
								Continue
							</AuthLayoutSubmitButton>
						</AuthLayoutFormSection>
					</>
				);

			case 'has-password':
				return (
					<>
						<AuthLayoutEmailDisplay
							email={step.email}
							onChangeEmail={resetToIdle}
							data-testid="email-display"
						/>
						<AuthLayoutFormSection>
							<PasswordInput
								data-testid="password-input"
								label="Password"
								placeholder="Your password"
								value={password}
								onChange={(e) => setPassword(e.currentTarget.value)}
								w="100%"
							/>
							{signInBtn.error && (
								<AuthLayoutAlert color="red" data-testid="signin-error-alert">
									{signInBtn.error}
								</AuthLayoutAlert>
							)}
							<AuthLayoutSubmitButton
								data-testid="sign-in-button"
								loading={signInBtn.loading}
								onClick={handleSignIn}
								type="button"
							>
								Sign In
							</AuthLayoutSubmitButton>
						</AuthLayoutFormSection>

						<AuthLayoutFooter>
							{forgotPasswordBtn.error && (
								<AuthLayoutAlert
									color="red"
									data-testid="forgot-password-error-alert"
								>
									{forgotPasswordBtn.error}
								</AuthLayoutAlert>
							)}
							<Button
								variant="subtle"
								size="xs"
								data-testid="forgot-password-button"
								loading={forgotPasswordBtn.loading}
								onClick={() => handleForgotPassword(step.email)}
							>
								Forgot password?
							</Button>
						</AuthLayoutFooter>
					</>
				);

			case 'new':
				return (
					<SignUpStep
						email={step.email}
						onChangeEmail={resetToIdle}
						onSignedUp={(email, sent) =>
							setStep({ type: sent ? 'email-sent' : 'email-not-sent', email })
						}
					/>
				);

			case 'email-not-sent':
				return (
					<EmailNotSentStep
						email={step.email}
						onSent={(email) => setStep({ type: 'email-sent', email })}
					/>
				);

			case 'social-only':
				return (
					<>
						<AuthLayoutFooter>
							<Button
								variant="subtle"
								size="xs"
								data-testid="change-email-button"
								onClick={resetToIdle}
							>
								Change email
							</Button>
						</AuthLayoutFooter>

						<AuthLayoutAlert color="yellow" data-testid="social-only-alert">
							This email is linked to a Google account. Use Google sign-in or
							reset your password.
						</AuthLayoutAlert>

						<AuthLayoutFooter>
							{forgotPasswordBtn.error && (
								<AuthLayoutAlert
									color="red"
									data-testid="forgot-password-error-alert"
								>
									{forgotPasswordBtn.error}
								</AuthLayoutAlert>
							)}
							<Button
								variant="subtle"
								size="xs"
								data-testid="forgot-password-button"
								loading={forgotPasswordBtn.loading}
								onClick={() => handleForgotPassword(step.email)}
							>
								Forgot password?
							</Button>
						</AuthLayoutFooter>
					</>
				);

			case 'email-sent':
				return (
					<AuthLayoutAlert color="green" data-testid="email-sent-alert">
						Check your inbox — we sent a verification link to {step.email}.
					</AuthLayoutAlert>
				);

			case 'forgot-password-sent':
				return (
					<AuthLayoutAlert
						color="green"
						data-testid="forgot-password-sent-alert"
					>
						Check your inbox — we sent a password reset link to {step.email}.
					</AuthLayoutAlert>
				);
		}
	};

	return <>{renderContent()}</>;
};
