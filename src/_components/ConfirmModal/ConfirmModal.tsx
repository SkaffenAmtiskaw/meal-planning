'use client';

import { Button, Group, Modal, Text } from '@mantine/core';

import { FormFeedbackAlert, modalTransition } from '@/_components';
import { useEscapeLayer } from '@/_hooks';

type Props = {
	opened: boolean;
	onClose: () => void;
	onConfirm: () => void;
	// For a confirm that runs an action. A confirm that only changes what's on screen has nothing to wait for.
	loading?: boolean;
	errorMessage?: string;
	title: string;
	message: React.ReactNode;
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
			// With no ×, focus starts on the cancel button, the choice that loses nothing.
			withCloseButton={false}
			centered
		>
			<Text size="sm">{message}</Text>
			<FormFeedbackAlert
				status={errorMessage ? 'error' : 'idle'}
				errorMessage={errorMessage}
			/>
			<Group justify="flex-end" mt="md">
				<Button
					data-testid="cancel-button"
					disabled={loading}
					onClick={onClose}
					variant="default"
				>
					{cancelButtonText}
				</Button>
				<Button
					color="red.9"
					data-testid="confirm-button"
					loading={loading}
					onClick={onConfirm}
				>
					{confirmButtonText}
				</Button>
			</Group>
		</Modal>
	);
};
