'use client';

import type { ReactNode } from 'react';

import { Modal, type ModalRootProps } from '@mantine/core';

import { ModalLayersProvider, useModalLayers } from '@/_hooks';

type Props = Omit<
	ModalRootProps,
	'closeOnEscape' | 'closeOnClickOutside' | 'children'
> & {
	children: ReactNode;
};

/**
 * A modal's box: its overlay and content box. What goes inside draws the
 * header and body, so a part that mounts on each open can draw a header that
 * reads its own state. A layer open inside can hold off the box's own Esc or
 * outside-click close.
 */
export function ModalShell({ children, ...rootProps }: Props) {
	const layers = useModalLayers();

	return (
		<Modal.Root {...rootProps} {...layers.rootProps}>
			<ModalLayersProvider value={layers.register}>
				<Modal.Overlay />
				<Modal.Content>{children}</Modal.Content>
			</ModalLayersProvider>
		</Modal.Root>
	);
}
