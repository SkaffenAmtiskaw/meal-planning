'use client';

import { cloneElement, type ReactElement, useState } from 'react';

import { Button, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from './AdaptiveMenuContext';
import type { AdaptiveMenuProps } from './types';

import { BottomSheet } from '../BottomSheet';

// Menu.Target opens the dropdown on a click and marks the trigger as opening a menu, so the trigger's own click handler has nothing to do.
const openedByMenuTarget = () => {};

/**
 * A menu of actions opened from the trigger it renders: a dropdown against
 * the trigger on desktop, or a bottom sheet with a Cancel button on phones.
 * Each item is written once as an AdaptiveMenuItem.
 */
export function AdaptiveMenu({
	renderTrigger,
	sheetLabel,
	sheetHeader,
	position,
	width,
	children,
}: AdaptiveMenuProps): ReactElement {
	const isMobile = useIsMobile();
	const [opened, setOpened] = useState(false);
	/**
	 * An item's action decides where focus goes, such as into the sheet it
	 * opens next, so a sheet closed for an item leaves focus alone. Every other
	 * way out puts focus back on the trigger.
	 */
	const [leavingForItem, setLeavingForItem] = useState(false);

	if (!isMobile) {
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

	const open = () => {
		setLeavingForItem(false);
		setOpened(true);
	};
	const close = () => setOpened(false);
	const closeForItem = () => {
		setLeavingForItem(true);
		setOpened(false);
	};

	return (
		<>
			{/* No Mantine target marks the trigger on a phone, so the menu does. */}
			{cloneElement(renderTrigger({ opened, onClick: open }), {
				'aria-haspopup': 'dialog',
				'aria-expanded': opened,
			})}
			<BottomSheet
				opened={opened}
				onClose={close}
				header={sheetHeader}
				label={sheetLabel}
				restoreFocus={!leavingForItem}
			>
				<AdaptiveMenuContext.Provider value={{ closeForItem }}>
					{children}
				</AdaptiveMenuContext.Provider>
				<Button variant="default" fullWidth mt="xs" onClick={close}>
					Cancel
				</Button>
			</BottomSheet>
		</>
	);
}
