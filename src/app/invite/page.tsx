import type React from 'react';

import { z } from 'zod';

import type { ValidateInviteTokenResult } from '@/_actions/sharing';
import { validateInviteToken } from '@/_actions/sharing/validateInviteToken';
import { getUser } from '@/_actions/user';
import { reportUnexpectedError } from '@/_reporting/reportUnexpectedError';
import { catchify } from '@/_utils/catchify';

import { AuthLayoutRoot } from '../_components/AuthLayout';
import { ExpiredInviteView } from './_components/ExpiredInviteView';
import { InvalidInviteView } from './_components/InvalidInviteView';
import { SignedInInviteCard } from './_components/SignedInInviteCard';
import { SignedOutInviteView } from './_components/SignedOutInviteView';

// A missing or repeated token reads as '', which no invite has.
const zSearchParams = z.object({
	token: z.string().catch(''),
});

const readUser = async () => {
	const [user, userError] = await catchify(getUser);
	if (userError) await reportUnexpectedError(userError);
	return user;
};

const pickView = (
	read: ValidateInviteTokenResult,
	user: Awaited<ReturnType<typeof readUser>>,
	token: string,
) => {
	if (read.type === 'expired') return <ExpiredInviteView email={read.email} />;
	if (read.type === 'invalid') return <InvalidInviteView />;
	if (user) {
		return (
			<SignedInInviteCard
				invitedEmail={read.email}
				plannerId={read.plannerId}
				plannerName={read.plannerName}
				token={token}
				user={user}
			/>
		);
	}
	return (
		<SignedOutInviteView
			email={read.email}
			plannerName={read.plannerName}
			token={token}
		/>
	);
};

export default async function Page({
	searchParams,
}: PageProps<'/invite'>): Promise<React.JSX.Element> {
	const { token } = zSearchParams.parse(await searchParams);
	const [read, user] = await Promise.all([
		validateInviteToken(token),
		readUser(),
	]);

	return <AuthLayoutRoot>{pickView(read, user, token)}</AuthLayoutRoot>;
}
