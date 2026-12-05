import { Stack } from '@mantine/core';

import { declineInvite, joinWithInvite } from '@/_actions/sharing';
import { getUserInvites } from '@/_actions/sharing/getUserInvites';

import { InvitesSection } from './InvitesSection';

export async function InvitesSettings({ email }: { email: string }) {
	const result = await getUserInvites(email);
	const invites = result.invites;

	return (
		<Stack>
			<InvitesSection
				invites={invites}
				onAccept={joinWithInvite}
				onDecline={declineInvite}
			/>
		</Stack>
	);
}
