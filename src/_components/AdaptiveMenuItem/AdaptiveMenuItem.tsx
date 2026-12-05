'use client';

import type { ReactElement, ReactNode } from 'react';

import { Menu } from '@mantine/core';

type AdaptiveMenuItemProps = {
	icon: ReactNode;
	onClick: () => void;
	children: ReactNode;
};

/**
 * One action in an AdaptiveMenu: an item in the desktop dropdown, which
 * closes the menu, then runs the action.
 */
export function AdaptiveMenuItem({
	icon,
	onClick,
	children,
}: AdaptiveMenuItemProps): ReactElement {
	return (
		<Menu.Item leftSection={icon} onClick={onClick}>
			{children}
		</Menu.Item>
	);
}
