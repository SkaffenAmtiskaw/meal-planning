'use client';

import type { ReactNode } from 'react';

import { Modal, type ModalRootProps } from '@mantine/core';

import { EscapeLayersProvider, useEscapeLayers } from '@/_hooks';

type Props = Omit<ModalRootProps, 'closeOnEscape' | 'children'> & {
	// The header, such as a ModalShellHeader, then a Modal.Body.
	children: ReactNode;
};

/**
 * A modal's box: its overlay and content box. What goes inside draws the
 * header and body, so a part that mounts on each open can draw a header that
 * reads its own state. A layer inside that closes on Esc, such as a picker,
 * takes Esc first, so one Esc closes only that layer.
 */
export function ModalShell({ children, ...rootProps }: Props) {
	const escapeLayers = useEscapeLayers();

	return (
		<Modal.Root {...rootProps} closeOnEscape={!escapeLayers.anyOpen}>
			<EscapeLayersProvider value={escapeLayers.register}>
				<Modal.Overlay />
				<Modal.Content>{children}</Modal.Content>
			</EscapeLayersProvider>
		</Modal.Root>
	);
}
