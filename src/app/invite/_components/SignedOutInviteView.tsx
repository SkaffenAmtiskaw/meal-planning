import type React from 'react';

import { InviteRegistrationFlow } from './InviteRegistrationFlow';

import { AuthLayoutHeader } from '../../_components/AuthLayout';

interface SignedOutInviteViewProps {
	email: string;
	plannerName: string;
	token: string;
}

export const SignedOutInviteView: React.FC<SignedOutInviteViewProps> = ({
	email,
	plannerName,
	token,
}) => (
	<>
		<AuthLayoutHeader>
			In order to join {plannerName} you must create an account.
		</AuthLayoutHeader>
		<InviteRegistrationFlow email={email} token={token} />
	</>
);
