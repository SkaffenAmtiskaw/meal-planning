'use client';

import { type ReactElement, type ReactNode, useContext } from 'react';

import { Button, type MantineColor, Menu, Text } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

type AdaptiveMenuItemProps = {
	icon: ReactNode;
	// The item's color, such as "red" for an action that destroys something. Mantine's default is the text color.
	color?: MantineColor;
	// A second, muted line under the label, such as what the action acts on. A screen reader reads it after the label, as part of the item's name.
	description?: ReactNode;
	// Whether the action opens a layer that takes focus, such as a picker. The menu then leaves focus to that layer rather than putting it on its trigger.
	opensLayer?: boolean;
	onClick: () => void;
	children: ReactNode;
};

/**
 * One action in an AdaptiveMenu: an item in the desktop dropdown, or a
 * full-width row in the phone sheet. Either way, choosing it closes the menu,
 * then runs the action. Focus goes back to the menu's trigger, unless the
 * action opens a layer of its own.
 */
export function AdaptiveMenuItem({
	icon,
	color,
	description,
	opensLayer = false,
	onClick,
	children,
}: AdaptiveMenuItemProps): ReactElement {
	const isMobile = useIsMobile();
	const menu = useContext(AdaptiveMenuContext);

	if (!menu) {
		throw new Error('AdaptiveMenuItem must be used within an AdaptiveMenu');
	}

	const choose = () => {
		if (opensLayer) {
			menu.closeForLayer();
		} else {
			menu.closeToTrigger();
		}
		onClick();
	};

	// Spans, since a button may hold only phrasing content. Drawn as blocks, so the second line sits under the label, both lined up at the start as the row's other labels are.
	const label =
		description === undefined ? (
			children
		) : (
			<Text span display="block" ta="start" inherit>
				{children}
				<Text
					span
					display="block"
					size={isMobile ? 'sm' : 'xs'}
					c="var(--text-muted)"
				>
					{description}
				</Text>
			</Text>
		);

	if (!isMobile) {
		return (
			<Menu.Item leftSection={icon} color={color} onClick={choose}>
				{label}
			</Menu.Item>
		);
	}

	return (
		<Button
			variant="subtle"
			color={color}
			fullWidth
			h={56}
			justify="flex-start"
			fz="md"
			fw={500}
			leftSection={icon}
			onClick={choose}
		>
			{label}
		</Button>
	);
}
