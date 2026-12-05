'use client';

import { useCallback } from 'react';

import { useDisclosure } from '@mantine/hooks';

import { useAsyncStatus } from '@/_hooks';
import type { ActionResult } from '@/_utils/actionResult';

import { ConfirmModal } from '../ConfirmModal';

interface ConfirmButtonProps {
	onConfirm: () => Promise<ActionResult>;
	onSuccess?: () => void;
	title: string;
	message: React.ReactNode;
	confirmButtonText?: string;
	renderTrigger: (onOpen: () => void) => React.ReactNode;
}

export const ConfirmButton = ({
	onConfirm,
	onSuccess,
	title,
	message,
	confirmButtonText = 'Confirm',
	renderTrigger,
}: ConfirmButtonProps) => {
	const [opened, { open, close }] = useDisclosure(false);
	const { status, error, run, reset } = useAsyncStatus();

	const handleConfirm = useCallback(async () => {
		await run(onConfirm, () => {
			onSuccess?.();
			close();
		});
	}, [onConfirm, onSuccess, run, close]);

	const handleClose = useCallback(() => {
		close();
		reset();
	}, [close, reset]);

	const isLoading = status === 'loading';

	return (
		<>
			{renderTrigger(open)}
			<ConfirmModal
				opened={opened}
				onClose={handleClose}
				onConfirm={handleConfirm}
				loading={isLoading}
				errorMessage={error || undefined}
				title={title}
				message={message}
				confirmButtonText={confirmButtonText}
			/>
		</>
	);
};
