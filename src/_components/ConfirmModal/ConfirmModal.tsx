'use client';

import type { ReactNode } from 'react';

import { Button, Group, Modal, Stack, Text } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { FormFeedbackAlert } from '../FormFeedbackAlert';
import { ModalShell } from '../ModalShell';
import { ModalShellHeader } from '../ModalShellHeader';

type Props = {
	opened: boolean;
	onClose: () => void;
	onConfirm: () => void;
	// For a confirm that runs an action. A confirm that only changes what's on screen has nothing to wait for.
	loading?: boolean;
	errorMessage?: string;
	title: string;
	message: ReactNode;
	confirmButtonText?: string;
	cancelButtonText?: string;
};

/**
 * A question the user confirms or cancels. It has no ×, so its buttons, Esc and
 * a click outside are the ways out.
 */
export const ConfirmModal = ({
	errorMessage,
	loading = false,
	message,
	onClose,
	onConfirm,
	opened,
	title,
	confirmButtonText = 'Confirm',
	cancelButtonText = 'Cancel',
}: Props) => {
	const isMobile = useIsMobile();

	const cancel = (
		<Button
			data-testid="cancel-button"
			// Focus starts here, the choice that loses nothing, wherever the button sits.
			data-autofocus
			disabled={loading}
			onClick={onClose}
			variant="default"
			size={isMobile ? 'lg' : undefined}
			fullWidth={isMobile}
		>
			{cancelButtonText}
		</Button>
	);
	const confirm = (
		<Button
			color="red.9"
			data-testid="confirm-button"
			loading={loading}
			onClick={onConfirm}
			size={isMobile ? 'lg' : undefined}
			fullWidth={isMobile}
		>
			{confirmButtonText}
		</Button>
	);

	return (
		<ModalShell opened={opened} onClose={onClose} centered blurred>
			<ModalShellHeader
				title={
					<Text span fw={700} inherit>
						{title}
					</Text>
				}
				plainTitle
			/>
			<Modal.Body>
				<Text size="sm">{message}</Text>
				<FormFeedbackAlert errorMessage={errorMessage} />
				{isMobile ? (
					// A phone stacks full-width buttons a thumb can reach, with the action on top.
					<Stack gap="xs" mt="md">
						{confirm}
						{cancel}
					</Stack>
				) : (
					<Group justify="flex-end" mt="md">
						{cancel}
						{confirm}
					</Group>
				)}
			</Modal.Body>
		</ModalShell>
	);
};
