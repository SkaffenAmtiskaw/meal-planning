'use client';

import type { ReactNode } from 'react';

import {
	type MantineTransition,
	Modal,
	type ModalRootProps,
} from '@mantine/core';

import { LayerProvider, SnackbarSlot, useLayer } from '@/_hooks';

/**
 * How every modal opens and closes. A plain fade leaves no transform on the
 * open box, so a bar drawn inside it stays at the bottom of the screen.
 */
const modalTransition = {
	transition: 'fade' as MantineTransition,
	duration: 200,
};

type Props = Omit<
	ModalRootProps,
	| 'closeOnEscape'
	| 'closeOnClickOutside'
	| 'zIndex'
	| 'transitionProps'
	| 'children'
> & {
	children: ReactNode;
	// Blurs the page behind the box.
	blurred?: boolean;
};

/**
 * A modal's box: its overlay and content box. What goes inside draws the
 * header and body, so a part that mounts on each open can draw a header that
 * reads its own state. The box joins the app's list of open layers, so its
 * content can hold Esc or a click outside, or override its close. While it's
 * the highest open layer with a place for the bar at the bottom of the screen,
 * the bar draws inside the box, so it's in the modal's focus order and read
 * out there.
 */
export function ModalShell({ children, blurred, ...rootProps }: Props) {
	const layer = useLayer({
		opened: rootProps.opened,
		onClose: rootProps.onClose,
		showsBar: true,
	});

	return (
		<Modal.Root
			{...rootProps}
			{...layer.props}
			onClose={layer.close}
			transitionProps={modalTransition}
		>
			<LayerProvider value={layer}>
				<Modal.Overlay blur={blurred ? 2 : undefined} />
				<Modal.Content ref={layer.boxRef}>
					{children}
					{/* Gone as the close starts, so a message shown as the modal closes is read out from the page. */}
					{rootProps.opened && <SnackbarSlot />}
				</Modal.Content>
			</LayerProvider>
		</Modal.Root>
	);
}
