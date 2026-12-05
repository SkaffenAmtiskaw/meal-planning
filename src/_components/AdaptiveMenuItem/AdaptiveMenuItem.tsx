'use client';

import { type ReactElement, type ReactNode, useContext } from 'react';

import { Button, type MantineColor, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

type AdaptiveMenuItemProps = {
	icon: ReactNode;
	// The item's color, such as "red" for an action that destroys something. Mantine's default is the text color.
	color?: MantineColor;
	onClick: () => void;
	children: ReactNode;
};

/**
 * One action in an AdaptiveMenu: an item in the desktop dropdown, or a
 * full-width row in the phone sheet. Either way, choosing it closes the menu,
 * then runs the action.
 */
export function AdaptiveMenuItem({
	icon,
	color,
	onClick,
	children,
}: AdaptiveMenuItemProps): ReactElement {
	const isMobile = useIsMobile();
	const menu = useContext(AdaptiveMenuContext);

	if (!menu) {
		throw new Error('AdaptiveMenuItem must be used within an AdaptiveMenu');
	}

	const choose = () => {
		menu.closeForItem();
		onClick();
	};

	if (!isMobile) {
		return (
			<Menu.Item leftSection={icon} color={color} onClick={choose}>
				{children}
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
			{children}
		</Button>
	);
}
