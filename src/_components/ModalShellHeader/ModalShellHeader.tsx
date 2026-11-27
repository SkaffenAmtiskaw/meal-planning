'use client';

import type { ReactNode } from 'react';

import { CloseButton, Modal, Stack } from '@mantine/core';

type Props = {
	title: ReactNode;
	// A line above the title, such as the meal modal's color and date.
	above?: ReactNode;
	// A line below the title, such as Add Meal's date.
	below?: ReactNode;
	// What Close does. It isn't the box's own close, so edit mode can ask about unsaved changes first.
	onClose: () => void;
};

/**
 * A modal's header inside a ModalShell: its title, with a line above or below
 * it, and Close. The part that knows what the header shows draws it.
 */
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
