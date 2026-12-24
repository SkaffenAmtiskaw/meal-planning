'use client';

import { type ReactElement, useState } from 'react';

import { CloseButton, Group, Paper, Text, VisuallyHidden } from '@mantine/core';

import { BusyButton } from '@/_components/BusyButton';
import { JumpKeyHint, useJumpPlace } from '@/_jumpKey';

import { staysUntilClosed } from './staysUntilClosed';
import type { SnackbarProps } from './types';
import classes from './Bar.module.css';

type BarProps = Omit<SnackbarProps, 'barRef' | 'shown'> & {
	shown: NonNullable<SnackbarProps['shown']>;
};

// One message, with its button and ×.
export function Bar({
	shown,
	announce,
	onPress,
	onDismiss,
}: BarProps): ReactElement {
	const [busy, setBusy] = useState(false);
	const fill = shown.tone === 'failure' ? 'red.8' : 'navy';
	// Exactly the messages that stay have a button.
	const hasButton = staysUntilClosed(shown);
	const jumpRef = useJumpPlace(hasButton);

	return (
		<Paper bg={fill} radius={10} shadow="lg">
			<Group justify="space-between" wrap="nowrap" mih={52} pl={18} pr={8}>
				<Text c="white" fz={15}>
					{shown.message}
				</Text>
				<Group ref={jumpRef} gap={4} wrap="nowrap">
					{hasButton && <JumpKeyHint />}
					{shown.action && (
						<BusyButton
							className={classes.action}
							variant="on-dark"
							color={fill}
							fw={700}
							busy={busy}
							// Only the first time the message shows, so a bar that moves when a modal opens or closes leaves focus where that put it.
							autoFocus={shown.takeFocus && announce}
							onClick={async () => {
								setBusy(true);
								await onPress();
								setBusy(false);
							}}
						>
							{shown.action.label}
						</BusyButton>
					)}
					{hasButton && (
						<CloseButton
							className={classes.close}
							variant="on-dark"
							onClick={onDismiss}
						>
							{/* Text rather than an aria-label, because a screen reader reading out a new bar can skip a label. */}
							<VisuallyHidden>Close</VisuallyHidden>
						</CloseButton>
					)}
				</Group>
			</Group>
		</Paper>
	);
}
