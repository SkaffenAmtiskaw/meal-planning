'use client';

import { type ReactElement, useState } from 'react';

import { CloseButton, Group, Paper, Text } from '@mantine/core';

import { BusyButton } from '@/_components/BusyButton';

import type { SnackbarProps } from './types';
import classes from './Snackbar.module.css';

/**
 * The bar at the bottom of the screen. Its live regions stay in the page while
 * no message shows, so a screen reader reads out each new one: politely for a
 * success, at once for a failure.
 */
export function Snackbar({
	barRef,
	shown,
	announce,
	pause,
	onPress,
	onDismiss,
}: SnackbarProps): ReactElement {
	// The key makes Try again's repeat of the same text a new message, so it's read out again.
	const bar = shown && (
		<Bar
			key={shown.id}
			shown={shown}
			announce={announce}
			pause={pause}
			onPress={onPress}
			onDismiss={onDismiss}
		/>
	);
	const failure = shown?.tone === 'failure';

	return (
		<div ref={barRef} className={classes.root} data-testid="snackbar-root">
			{/* Read out only what's added, so the spinner in a pressed button doesn't read the whole bar again. */}
			<output aria-atomic={false}>{announce && !failure && bar}</output>
			<div role="alert" aria-atomic={false}>
				{announce && failure && bar}
			</div>
			{!announce && bar}
		</div>
	);
}

type BarProps = Omit<SnackbarProps, 'barRef' | 'shown'> & {
	shown: NonNullable<SnackbarProps['shown']>;
};

function Bar({ shown, announce, pause, onPress, onDismiss }: BarProps) {
	const [busy, setBusy] = useState(false);
	const failure = shown.tone === 'failure';
	const fill = failure ? 'red.8' : 'navy';

	return (
		<Paper bg={fill} radius={10} shadow="lg" {...pause}>
			<Group justify="space-between" wrap="nowrap" mih={52} pl={18} pr={8}>
				<Text c="white" fz={15}>
					{shown.message}
				</Text>
				<Group gap={4} wrap="nowrap">
					{shown.action && (
						<BusyButton
							variant="on-dark"
							color={fill}
							fw={700}
							busy={busy}
							// Only where it was first shown, so a bar that moves to the page when a modal closes leaves focus where the close put it.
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
					{failure && (
						<CloseButton
							aria-label="Close"
							variant="on-dark"
							onClick={onDismiss}
						/>
					)}
				</Group>
			</Group>
		</Paper>
	);
}
