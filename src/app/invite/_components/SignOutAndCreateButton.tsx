'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { Button } from '@mantine/core';

import { client } from '@/_auth/client';

interface SignOutAndCreateButtonProps {
	token: string;
}

export const SignOutAndCreateButton: React.FC<SignOutAndCreateButtonProps> = ({
	token,
}) => {
	const router = useRouter();
	const [pending, startTransition] = useTransition();

	const handleClick = () =>
		startTransition(async () => {
			await client.signOut();
			// The invite page is dynamic, so pushing its own URL renders it again on the server, now signed out.
			router.push(`/invite?token=${token}`);
		});

	return (
		<Button variant="outline" fullWidth loading={pending} onClick={handleClick}>
			Sign out and create account
		</Button>
	);
};
