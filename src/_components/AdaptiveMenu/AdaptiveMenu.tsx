'use client';

import { type ReactElement, useState } from 'react';

import { Menu } from '@mantine/core';

import type { AdaptiveMenuProps } from './types';

// Menu.Target opens the dropdown on a click and marks the trigger as opening a menu, so the trigger's own click handler has nothing to do.
const openedByMenuTarget = () => {};

/**
 * A menu of actions opened from the trigger it renders, as a dropdown against
 * the trigger. Each item is written once as an AdaptiveMenuItem.
 */
export function AdaptiveMenu({
	renderTrigger,
	position,
	width,
	children,
}: AdaptiveMenuProps): ReactElement {
	const [opened, setOpened] = useState(false);

	return (
		<Menu
			opened={opened}
			onChange={setOpened}
			position={position}
			width={width}
		>
			<Menu.Target>
				{renderTrigger({ opened, onClick: openedByMenuTarget })}
			</Menu.Target>
			<Menu.Dropdown>{children}</Menu.Dropdown>
		</Menu>
	);
}
