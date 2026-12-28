'use client';

import { cloneElement, type ReactElement, useRef, useState } from 'react';

import { Button, Menu } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';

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
	 * A layer an item opens takes focus itself, so a menu closed for one leaves
	 * focus alone. Every other way out puts focus back on the trigger.
	 */
	const [leavingForLayer, setLeavingForLayer] = useState(false);
	const triggerRef = useRef<HTMLElement>(null);

	const open = () => {
		/**
		 * Mantine returns focus to what had it when the menu opened, and Safari
		 * doesn't focus a button when it's clicked. Without this, closing the menu
		 * there would put focus on whatever is around the trigger.
		 */
		triggerRef.current?.focus({ preventScroll: true });
		setLeavingForLayer(false);
		setOpened(true);
	};
	const closeToTrigger = () => setOpened(false);
	const closeForLayer = () => {
		setLeavingForLayer(true);
		setOpened(false);
	};

	const trigger = renderTrigger({
		opened,
		onClick: isMobile ? open : openedByMenuTarget,
	});
	const mergedTriggerRef = useMergedRef(trigger.props.ref, triggerRef);
	const items = (
		<AdaptiveMenuContext.Provider value={{ closeToTrigger, closeForLayer }}>
			{children}
		</AdaptiveMenuContext.Provider>
	);

	if (!isMobile) {
		return (
			<DropdownMenu
				opened={opened}
				onChange={(next) => (next ? open() : closeToTrigger())}
				returnFocus={!leavingForLayer}
				position={position}
				width={width}
			>
				<Menu.Target>
					{cloneElement(trigger, { ref: mergedTriggerRef })}
				</Menu.Target>
				<Menu.Dropdown>{items}</Menu.Dropdown>
			</DropdownMenu>
		);
	}

	return (
		<>
			{/* No Mantine target marks the trigger on a phone, so the menu does. */}
			{cloneElement(trigger, {
				ref: mergedTriggerRef,
				'aria-haspopup': 'dialog',
				'aria-expanded': opened,
			})}
			<BottomSheet
				opened={opened}
				onClose={closeToTrigger}
				header={sheetHeader}
				label={sheetLabel}
				restoreFocus={!leavingForLayer}
			>
				{items}
				<Button variant="default" fullWidth mt="xs" onClick={closeToTrigger}>
					Cancel
				</Button>
			</BottomSheet>
		</>
	);
}
