'use client';

import {
	type AriaAttributes,
	cloneElement,
	type ReactElement,
	type ReactNode,
} from 'react';

import { Popover, type PopoverProps } from '@mantine/core';

import { useEscapeLayer, useIsMobile, useOutsideClickLayer } from '@/_hooks';

import { BottomSheet } from '../BottomSheet';

type AdaptivePopoverProps = {
	opened: boolean;
	// Called when the popover or sheet asks to close, such as on Esc or a click outside it.
	onClose: () => void;
	// The sheet's title on phones. The desktop popover has no title.
	sheetTitle: string;
	// Where the desktop popover opens against its target, such as "top-start". Mantine's default is below.
	position?: PopoverProps['position'];
	/**
	 * The element that opens it. It has to take a ref, since the desktop
	 * popover anchors to it, and pass ARIA props on to its element, since
	 * both the popover and the sheet add them.
	 */
	target: ReactElement<AriaAttributes>;
	children: ReactNode;
};

/**
 * Shows its content in a popover anchored to its target on desktop, or in a
 * bottom sheet on phones. Its caller owns the open state.
 */
export function AdaptivePopover({
	opened,
	onClose,
	sheetTitle,
	position,
	target,
	children,
}: AdaptivePopoverProps): ReactElement {
	const isMobile = useIsMobile();
	// Esc closes it through the layer stack, so inside a modal one Esc reaches only the newest layer. The phone sheet registers itself.
	useEscapeLayer(opened && !isMobile, onClose);
	// Inside a modal, a click outside closes only the popover, not the modal under it. The phone sheet's own backdrop takes the tap.
	useOutsideClickLayer(opened && !isMobile);

	if (isMobile) {
		return (
			<>
				{/* The desktop popover's target gets these from Mantine; the sheet has no target to add them. */}
				{cloneElement(target, {
					'aria-haspopup': 'dialog',
					'aria-expanded': opened,
				})}
				<BottomSheet opened={opened} onClose={onClose} title={sheetTitle}>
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
			// With no room on either side, such as above a modal's footer in a short window, it slides along its side to stay in view, over its target if need be.
			middlewares={{ shift: { crossAxis: true } }}
			trapFocus
			returnFocus
			closeOnEscape={false}
		>
			<Popover.Target>{target}</Popover.Target>
			<Popover.Dropdown>{children}</Popover.Dropdown>
		</Popover>
	);
}
