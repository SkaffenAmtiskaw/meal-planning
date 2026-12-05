import type React from 'react';

import { Alert, Stack, Text } from '@mantine/core';

import { LinkButton } from '@/_components';

interface ExpiredInviteViewProps {
	email: string;
}

export const ExpiredInviteView: React.FC<ExpiredInviteViewProps> = ({
	email,
}) => (
	<Stack>
		<Alert color="yellow" data-testid="expired-alert">
			This invite has expired
		</Alert>

		<Text data-testid="expired-message">
			You can still create an account or sign in with {email}
		</Text>

		<LinkButton href="/" variant="cta" data-testid="continue-button">
			Continue to Sign In
		</LinkButton>
	</Stack>
);
