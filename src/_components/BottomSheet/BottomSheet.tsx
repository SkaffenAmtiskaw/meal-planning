'use client';

import type { ReactElement, ReactNode } from 'react';

import { Drawer, getDefaultZIndex } from '@mantine/core';

import { useEscapeLayer, useSwipe } from '@/_hooks';

import type { BottomSheetNaming } from './types';
import classes from './BottomSheet.module.css';

type BottomSheetProps = BottomSheetNaming & {
	opened: boolean;
	onClose: () => void;
	/**
	 * Whether closing puts focus back on what had it when the sheet opened. Its
	 * opener turns it off when that element is gone by the time the sheet
	 * closes, and places focus itself.
	 */
	restoreFocus?: boolean;
	children: ReactNode;
};

/**
 * A sheet that slides up from the bottom of the screen over a dimmed page,
 * with a handle and a header: a title and a Close button, or a header of its
 * caller's own. Tapping the dimmed page or swiping down on the handle or
 * header closes it. Swipes in its content never do. Its content scrolls once
 * the sheet would pass 90% of the screen.
 */
export function BottomSheet({
	opened,
	onClose,
	restoreFocus = true,
	children,
	...naming
}: BottomSheetProps): ReactElement {
	useEscapeLayer(opened, onClose);
	const swipeRef = useSwipe<HTMLDivElement>({
		onSwipe: (direction) => {
			if (direction === 'down') {
				onClose();
			}
		},
	});

	return (
		<Drawer.Root
			opened={opened}
			onClose={onClose}
			// Esc closes it through the layer stack, so inside a modal one Esc reaches only the newest layer.
			closeOnEscape={false}
			returnFocus={restoreFocus}
			position="bottom"
			// Above any modal it opens over, whatever order they mount in.
			zIndex={getDefaultZIndex('modal') + 1}
			classNames={{
				content: classes.content,
				header: classes.header,
				body: classes.body,
			}}
		>
			<Drawer.Overlay />
			{/* Mantine links Drawer.Title as the dialog's name only after the title mounts, which is after a screen reader has announced the dialog, so the sheet names itself from the start. */}
			<Drawer.Content aria-label={naming.title ?? naming.label}>
				<div ref={swipeRef} className={classes.handle} aria-hidden="true" />
				{naming.title === undefined ? (
					<div ref={swipeRef} className={classes.header}>
						{naming.header}
					</div>
				) : (
					<Drawer.Header ref={swipeRef}>
						<Drawer.Title fw={700} fz="lg">
							{naming.title}
						</Drawer.Title>
						<Drawer.CloseButton aria-label="Close" />
					</Drawer.Header>
				)}
				<Drawer.Body>{children}</Drawer.Body>
			</Drawer.Content>
		</Drawer.Root>
	);
}
