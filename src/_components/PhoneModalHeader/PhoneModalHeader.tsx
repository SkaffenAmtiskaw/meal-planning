'use client';

import type { ReactNode } from 'react';

import { Button, Modal, Stack } from '@mantine/core';

import classes from './PhoneModalHeader.module.css';

type Props = {
	title: ReactNode;
	below?: ReactNode;
	// Cancel calls this rather than closing the box itself, so the caller can ask first, such as about unsaved changes.
	onCancel: () => void;
};

/** A full-screen modal's top bar on a phone: Cancel on the left, and the title centered with an optional line below it. */
export function PhoneModalHeader({ title, below, onCancel }: Props) {
	return (
		<Modal.Header className={classes.root}>
			<Button variant="subtle" px={0} justify="flex-start" onClick={onCancel}>
				Cancel
			</Button>
			<Stack gap={0} align="center">
				<Modal.Title fw={700}>{title}</Modal.Title>
				{below}
			</Stack>
		</Modal.Header>
	);
}
