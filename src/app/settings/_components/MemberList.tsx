'use client';

import { Alert, Grid, Group, Stack, Text } from '@mantine/core';

import type { PlannerMember } from '@/_actions/sharing';
import { canManageMember, getAvailableAccessLevels } from '@/_models/user';

import { AccessLevelBadge } from './AccessLevelBadge';
import { MemberActions } from './MemberActions';

interface MemberListProps {
	members: PlannerMember[];
	currentUserIsOwner: boolean;
	plannerId: string;
	onUpdate: () => void;
	onError: (errorMessage: string) => void;
	updateError: string | null;
}

export const MemberList = ({
	members,
	currentUserIsOwner,
	plannerId,
	onUpdate,
	onError,
	updateError,
}: MemberListProps) => {
	return (
		<Stack>
			{members.map((member) => (
				<Grid key={member.email} align="center">
					<Grid.Col span="auto">
						<Text fw={500}>{member.name}</Text>
						<Text size="sm" c="dimmed">
							{member.email}
						</Text>
					</Grid.Col>
					<Grid.Col span="content">
						<Group gap="xs">
							<AccessLevelBadge accessLevel={member.accessLevel} />
							<MemberActions
								plannerId={plannerId}
								memberEmail={member.email}
								memberName={member.name}
								currentAccessLevel={member.accessLevel}
								availableLevels={getAvailableAccessLevels(currentUserIsOwner)}
								onUpdate={onUpdate}
								onRemove={onUpdate}
								onError={onError}
								hidden={
									!canManageMember(currentUserIsOwner, member.accessLevel)
								}
							/>
						</Group>
					</Grid.Col>
				</Grid>
			))}
			{updateError && (
				<Alert color="red" data-testid="update-error" mt="sm">
					{updateError}
				</Alert>
			)}
		</Stack>
	);
};
