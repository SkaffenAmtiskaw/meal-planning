'use client';

import { type ReactElement, type ReactNode, useId } from 'react';

import { Popover, type PopoverProps, Stack, Text } from '@mantine/core';

import { useEscapeLayer, useIsMobile, useOutsideClickLayer } from '@/_hooks';

import type { AdaptivePopoverNaming } from './types';

import { BottomSheet } from '../BottomSheet';

type AdaptivePopoverProps = AdaptivePopoverNaming & {
	opened: boolean;
	// Called when the popover or sheet asks to close, such as on Esc or a click outside it.
	onClose: () => void;
	// Where the desktop popover opens against its anchor, such as "top-start". Mantine's default is below.
	position?: PopoverProps['position'];
	/**
	 * Whether closing puts focus back on what had it when the popover or sheet
	 * opened. Its opener turns it off when that element is gone by the time it
	 * closes, and places focus itself.
	 */
	restoreFocus?: boolean;
	/**
	 * The element the desktop popover opens against. It has to take a ref,
	 * since the popover anchors to it. The popover adds no ARIA to it, so an
	 * element that already opens something else, such as a menu's button,
	 * keeps its own.
	 */
	anchor: ReactElement;
	children: ReactNode;
};

/**
 * Shows its content in a popover anchored to its anchor on desktop, or in a
 * bottom sheet on phones, and names it for screen readers. Its caller owns the
 * open state.
 */
export function AdaptivePopover({
	opened,
	onClose,
	title,
	name,
	sheetTitle,
	position,
	restoreFocus = true,
	anchor,
	children,
}: AdaptivePopoverProps): ReactElement {
	const isMobile = useIsMobile();
	const titleId = useId();
	// Esc closes it through the layer stack, so inside a modal one Esc reaches only the newest layer. The phone sheet registers itself.
	useEscapeLayer(opened && !isMobile, onClose);
	// Inside a modal, a click outside closes only the popover, not the modal under it. The phone sheet's own backdrop takes the tap.
	useOutsideClickLayer(opened && !isMobile);

	if (isMobile) {
		return (
			<>
				{anchor}
				<BottomSheet
					opened={opened}
					onClose={onClose}
					title={title ?? sheetTitle}
					restoreFocus={restoreFocus}
				>
					{children}
				</BottomSheet>
			</>
		);
	}

	return (
		<Popover
			opened={opened}
			onDismiss={onClose}
			position={position}
			// With no room on either side, such as above a modal's footer in a short window, it slides along its side to stay in view, over its anchor if need be.
			middlewares={{ shift: { crossAxis: true } }}
			// Mantine's roles name the dialog after its target and mark the target as its opener, which would fight an anchor that opens something else.
			withRoles={false}
			trapFocus
			returnFocus={restoreFocus}
			closeOnEscape={false}
		>
			<Popover.Target>{anchor}</Popover.Target>
			<Popover.Dropdown
				role="dialog"
				aria-labelledby={title ? titleId : undefined}
				aria-label={title ? undefined : name}
				// Mantine's roles also let the dialog itself take focus, which the focus trap can need.
				tabIndex={-1}
			>
				{title ? (
					<Stack gap="sm">
						<Text id={titleId} fz="md" fw={700}>
							{title}
						</Text>
						{children}
					</Stack>
				) : (
					children
				)}
			</Popover.Dropdown>
		</Popover>
	);
}
