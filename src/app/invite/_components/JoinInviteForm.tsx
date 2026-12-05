'use client';

import { useRouter } from 'next/navigation';

import { Stack } from '@mantine/core';

import { joinWithInvite } from '@/_actions/sharing';
import { useAsyncStatus } from '@/_hooks';
import { calendarPath } from '@/app/_utils/calendarPath';

import {
	AuthLayoutAlert,
	AuthLayoutSubmitButton,
} from '../../_components/AuthLayout';

interface JoinInviteFormProps {
	token: string;
	name: string;
}

export const JoinInviteForm: React.FC<JoinInviteFormProps> = ({
	token,
	name,
}) => {
	const router = useRouter();
	const { status, error, run } = useAsyncStatus();

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		run(
			() => joinWithInvite({ token }),
			({ plannerId }) => router.push(calendarPath(plannerId)),
		);
	};

	return (
		<Stack component="form" onSubmit={handleSubmit} gap="md">
			{error && <AuthLayoutAlert>{error}</AuthLayoutAlert>}
			<AuthLayoutSubmitButton loading={status === 'loading'}>
				Join as {name}
			</AuthLayoutSubmitButton>
		</Stack>
	);
};
