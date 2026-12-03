'use client';

import type { ReactNode } from 'react';

import { Button, Group, Modal, Stack, Text } from '@mantine/core';

import { FormFeedbackAlert, modalTransition } from '@/_components';
import { useEscapeLayer, useIsMobile } from '@/_hooks';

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
 * Its Esc goes through the modal layers, so inside a modal one Esc closes only
 * the question and leaves the modal under it open.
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
	useEscapeLayer(opened, onClose);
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
		<Modal
			onClose={onClose}
			opened={opened}
			title={
				<Text span fw={700} inherit>
					{title}
				</Text>
			}
			closeOnEscape={false}
			// Its own Modal rather than ModalShell, because the shell's Esc would close it on the same key press that opens it.
			transitionProps={modalTransition}
			withCloseButton={false}
			centered
		>
			<Text size="sm">{message}</Text>
			<FormFeedbackAlert
				status={errorMessage ? 'error' : 'idle'}
				errorMessage={errorMessage}
			/>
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
		</Modal>
	);
};
