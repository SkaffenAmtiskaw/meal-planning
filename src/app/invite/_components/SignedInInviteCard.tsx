import type React from 'react';

import { Stack, Text } from '@mantine/core';

import { LinkButton } from '@/_components';
import { findPlannerMembership, type UserInterface } from '@/_models/user';
import { calendarPath } from '@/app/_utils/calendarPath';

import { SignOutAndCreateButton } from './SignOutAndCreateButton';

import {
	AuthLayoutDivider,
	AuthLayoutEmailDisplay,
	AuthLayoutFormSection,
	AuthLayoutHeader,
	AuthLayoutSubmitButton,
} from '../../_components/AuthLayout';

interface SignedInInviteCardProps {
	invitedEmail: string;
	plannerId: string;
	plannerName: string;
	token: string;
	user: UserInterface;
}

export const SignedInInviteCard: React.FC<SignedInInviteCardProps> = ({
	invitedEmail,
	plannerId,
	plannerName,
	token,
	user,
}) => {
	const isMember = !!findPlannerMembership(user.planners, plannerId);

	return (
		<>
			<AuthLayoutHeader>
				You&apos;ve been invited to join {plannerName}.
			</AuthLayoutHeader>
			<AuthLayoutFormSection>
				<Stack gap={0}>
					<Text size="sm" c="dimmed" ta="center">
						You&apos;re signed in as {user.name}
					</Text>
					<AuthLayoutEmailDisplay email={user.email} />
				</Stack>

				{isMember ? (
					<>
						<Text size="sm" ta="center">
							This account is already a member of {plannerName}.
						</Text>
						<LinkButton href={calendarPath(plannerId)} fullWidth>
							Go to planner
						</LinkButton>
					</>
				) : (
					<AuthLayoutSubmitButton type="button">
						Join as {user.name}
					</AuthLayoutSubmitButton>
				)}

				<AuthLayoutDivider label="or" />

				<Text size="sm" ta="center">
					Create a new account for
					<br />
					{invitedEmail}
				</Text>
				<SignOutAndCreateButton token={token} />
			</AuthLayoutFormSection>
		</>
	);
};
