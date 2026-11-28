'use client';

import type { ReactNode } from 'react';

import { CloseButton, Modal, Stack } from '@mantine/core';

type Props = {
	title: ReactNode;
	above?: ReactNode;
	below?: ReactNode;
	// Close calls this rather than closing the box itself, so the caller can ask first, such as about unsaved changes.
	onClose: () => void;
};

export function ModalShellHeader({ title, above, below, onClose }: Props) {
	return (
		<Modal.Header>
			<Stack gap={0}>
				{above}
				<Modal.Title fw={700} fz="xl">
					{title}
				</Modal.Title>
				{below}
			</Stack>
			<CloseButton aria-label="Close" onClick={onClose} />
		</Modal.Header>
	);
}
