'use client';

import type { ReactNode } from 'react';

import { Modal, type ModalRootProps } from '@mantine/core';

import { ModalLayersProvider, SnackbarSlot, useModalLayers } from '@/_hooks';

type Props = Omit<
	ModalRootProps,
	'closeOnEscape' | 'closeOnClickOutside' | 'transitionProps' | 'children'
> & {
	children: ReactNode;
};

/**
 * A modal's box: its overlay and content box. What goes inside draws the
 * header and body, so a part that mounts on each open can draw a header that
 * reads its own state. A layer open inside can hold off the box's own Esc or
 * outside-click close, or take them over. While it's open, the bar at the
 * bottom of the screen draws inside the box, so it's in the modal's focus
 * order and read out there.
 */
export function ModalShell({ children, ...rootProps }: Props) {
	const layers = useModalLayers(rootProps.onClose);

	return (
		<Modal.Root
			{...rootProps}
			{...layers.rootProps}
			// A plain fade leaves no transform on the open box, so the bar drawn inside it stays at the bottom of the screen.
			transitionProps={{ transition: 'fade', duration: 200 }}
		>
			<ModalLayersProvider value={layers.register}>
				<Modal.Overlay />
				<Modal.Content>
					{children}
					{/* Gone as the close starts, so a message shown as the modal closes is read out from the page. */}
					{rootProps.opened && <SnackbarSlot />}
				</Modal.Content>
			</ModalLayersProvider>
		</Modal.Root>
	);
}
