'use client';

import { cloneElement, type ReactElement, useState } from 'react';

import { Button, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from './AdaptiveMenuContext';
import type { AdaptiveMenuProps } from './types';

import { BottomSheet } from '../BottomSheet';
import { DropdownMenu } from '../DropdownMenu';

// Menu.Target opens the dropdown on a click and marks the trigger as opening a menu, so the trigger's own click handler has nothing to do.
const openedByMenuTarget = () => {};

/**
 * A menu of actions opened from the trigger it renders: a dropdown against
 * the trigger on desktop, or a bottom sheet with a Cancel button on phones.
 * Each item is written once and drawn in whichever form the menu takes.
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
	 * An item's action decides where focus goes, such as into the picker it
	 * opens next, or to another element once the item's own trigger is gone.
	 * So a menu closed for an item leaves focus alone. Every other way out puts
	 * focus back on the trigger.
	 */
	const [leavingForItem, setLeavingForItem] = useState(false);

	const open = () => {
		setLeavingForItem(false);
		setOpened(true);
	};
	const close = () => setOpened(false);
	const closeForItem = () => {
		setLeavingForItem(true);
		setOpened(false);
	};

	if (!isMobile) {
		return (
			<DropdownMenu
				opened={opened}
				onChange={(next) => (next ? open() : close())}
				returnFocus={!leavingForItem}
				position={position}
				width={width}
			>
				<Menu.Target>
					{renderTrigger({ opened, onClick: openedByMenuTarget })}
				</Menu.Target>
				<Menu.Dropdown>
					<AdaptiveMenuContext.Provider value={{ closeForItem }}>
						{children}
					</AdaptiveMenuContext.Provider>
				</Menu.Dropdown>
			</DropdownMenu>
		);
	}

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
