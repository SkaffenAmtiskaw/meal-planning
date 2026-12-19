'use client';

import {
	AuthLayoutAlert,
	AuthLayoutFormSection,
	AuthLayoutSubmitButton,
} from './AuthLayout';

import { useSendVerificationEmail } from '../_hooks/useSendVerificationEmail/useSendVerificationEmail';

interface EmailNotSentStepProps {
	email: string;
	onSent: (email: string) => void;
}

export const EmailNotSentStep: React.FC<EmailNotSentStepProps> = ({
	email,
	onSent,
}) => {
	const { send, loading, error } = useSendVerificationEmail();

	const handleSendAgain = async () => {
		if (await send(email)) {
			onSent(email);
		}
	};

	return (
		<AuthLayoutFormSection>
			<AuthLayoutAlert color="red" data-testid="email-not-sent-alert">
				We couldn't send your verification email
			</AuthLayoutAlert>
			{error && (
				<AuthLayoutAlert color="red" data-testid="send-again-error-alert">
					{error}
				</AuthLayoutAlert>
			)}
			<AuthLayoutSubmitButton
				data-testid="send-again-button"
				loading={loading}
				onClick={handleSendAgain}
				type="button"
			>
				Send again
			</AuthLayoutSubmitButton>
		</AuthLayoutFormSection>
	);
};
