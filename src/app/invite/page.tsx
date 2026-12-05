import type React from 'react';

import { z } from 'zod';

import { validateInviteToken } from '@/_actions/sharing/validateInviteToken';

import { AuthLayoutRoot } from '../_components/AuthLayout';
import { ExpiredInviteView } from './_components/ExpiredInviteView';
import { InvalidInviteView } from './_components/InvalidInviteView';
import { SignedOutInviteView } from './_components/SignedOutInviteView';

// A missing or repeated token reads as '', which no invite has.
const zSearchParams = z.object({
	token: z.string().catch(''),
});

export default async function Page({
	searchParams,
}: PageProps<'/invite'>): Promise<React.JSX.Element> {
	const { token } = zSearchParams.parse(await searchParams);
	const read = await validateInviteToken(token);

	return (
		<AuthLayoutRoot>
			{read.type === 'valid' && (
				<SignedOutInviteView
					email={read.email}
					plannerName={read.plannerName}
					token={token}
				/>
			)}
			{read.type === 'expired' && <ExpiredInviteView email={read.email} />}
			{read.type === 'invalid' && <InvalidInviteView />}
		</AuthLayoutRoot>
	);
}
