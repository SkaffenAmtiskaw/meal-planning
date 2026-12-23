'use client';

import type { ReactNode } from 'react';

import { CloseButton, Modal, Stack } from '@mantine/core';

type Props = {
	title: ReactNode;
	above?: ReactNode;
	below?: ReactNode;
	// Close calls this rather than closing the box itself, so the caller can ask first, such as about unsaved changes. Left out, there's no ×.
	onClose?: () => void;
	// Mantine's own small title, for a short modal such as a question or a one-field form.
	plainTitle?: boolean;
	className?: string;
};

export function ModalShellHeader({
	title,
	above,
	below,
	onClose,
	plainTitle,
	className,
}: Props) {
	return (
		<Modal.Header className={className}>
			<Stack gap={0}>
				{above}
				<Modal.Title {...(!plainTitle && { fw: 700, fz: 'xl' })}>
					{title}
				</Modal.Title>
				{below}
			</Stack>
			{onClose && <CloseButton aria-label="Close" onClick={onClose} />}
		</Modal.Header>
	);
}
