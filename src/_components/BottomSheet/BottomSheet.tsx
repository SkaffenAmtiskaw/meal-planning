'use client';

import type { ReactElement, ReactNode } from 'react';

import { Drawer } from '@mantine/core';

import { LayerProvider, SnackbarSlot, useLayer, useSwipe } from '@/_hooks';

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
 * the sheet would pass 90% of the screen, and the header stays in view. While
 * it's the highest open layer with a place for the bar at the bottom of the
 * screen, the bar draws below the content, so it's in the sheet's focus order
 * and stays in view too.
 */
export function BottomSheet({
	opened,
	onClose,
	restoreFocus = true,
	children,
	...naming
}: BottomSheetProps): ReactElement {
	const layer = useLayer({ opened, onClose, showsBar: true });
	const swipeRef = useSwipe({
		onSwipe: (direction) => {
			if (direction === 'down') {
				layer.close();
			}
		},
	});

	return (
		<Drawer.Root
			opened={opened}
			{...layer.props}
			onClose={layer.close}
			returnFocus={restoreFocus}
			position="bottom"
			classNames={{
				content: classes.content,
				header: classes.header,
			}}
		>
			<LayerProvider value={layer}>
				<Drawer.Overlay />
				{/* Mantine links Drawer.Title as the dialog's name only after the title mounts, which is after a screen reader has announced the dialog, so the sheet names itself from the start. */}
				<Drawer.Content
					ref={layer.boxRef}
					aria-label={naming.title ?? naming.label}
				>
					<div ref={swipeRef} className={classes.handle} aria-hidden="true" />
					{naming.title === undefined ? (
						<header ref={swipeRef} className={classes.header}>
							{naming.header}
						</header>
					) : (
						<Drawer.Header ref={swipeRef}>
							<Drawer.Title fw={700} fz="lg">
								{naming.title}
							</Drawer.Title>
							<Drawer.CloseButton aria-label="Close" />
						</Drawer.Header>
					)}
					{/* A plain box, because Drawer.Body makes everything in it the dialog's description, so a screen reader could read out a whole calendar as the sheet opens. */}
					<div className={classes.body}>{children}</div>
					{/* Gone as the close starts, so a message shown as the sheet closes is read out from the page. */}
					{opened && <SnackbarSlot placement="in-flow" />}
				</Drawer.Content>
			</LayerProvider>
		</Drawer.Root>
	);
}
