'use client';

import { type ReactElement, type ReactNode, useContext } from 'react';

import { Button, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

type AdaptiveMenuItemProps = {
	icon: ReactNode;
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
	onClick,
	children,
}: AdaptiveMenuItemProps): ReactElement {
	const isMobile = useIsMobile();
	const menu = useContext(AdaptiveMenuContext);

	if (!isMobile) {
		return (
			<Menu.Item leftSection={icon} onClick={onClick}>
				{children}
			</Menu.Item>
		);
	}

	if (!menu) {
		throw new Error('AdaptiveMenuItem must be used within an AdaptiveMenu');
	}

	return (
		<Button
			variant="subtle"
			fullWidth
			h={56}
			justify="flex-start"
			fz="md"
			fw={500}
			leftSection={icon}
			onClick={() => {
				menu.closeForItem();
				onClick();
			}}
		>
			{children}
		</Button>
	);
}
