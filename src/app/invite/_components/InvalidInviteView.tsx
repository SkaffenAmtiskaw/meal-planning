import type React from 'react';

import { Text, Title } from '@mantine/core';

import { LinkButton } from '@/_components';

export const InvalidInviteView: React.FC = () => (
	<>
		<Title>Invalid Invite</Title>
		<Text>This invite link is invalid or has already been used.</Text>
		<LinkButton href="/" variant="cta">
			Go to Sign In
		</LinkButton>
	</>
);
