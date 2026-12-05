import type { AriaAttributes, ReactElement, ReactNode } from 'react';

import type { MenuProps } from '@mantine/core';

// What the menu gives the element that opens it.
export type AdaptiveMenuTrigger = {
	opened: boolean;
	onClick: () => void;
};

export type AdaptiveMenuProps = {
	/**
	 * Renders the element that opens the menu, given whether the menu is open
	 * and the click handler that opens it. The element has to take a ref, since
	 * the desktop dropdown anchors to it, and pass ARIA props on to its element,
	 * since the menu marks it as opening a popup.
	 */
	renderTrigger: (trigger: AdaptiveMenuTrigger) => ReactElement<AriaAttributes>;
	// What a screen reader calls the phone sheet, such as "Actions for Dinner".
	sheetLabel: string;
	// What the phone sheet shows above its items, such as what the actions act on.
	sheetHeader: ReactNode;
	// Where the desktop dropdown opens against its trigger, such as "bottom-end". Mantine's default is below.
	position?: MenuProps['position'];
	// The desktop dropdown's width. Mantine's default is the trigger's width.
	width?: MenuProps['width'];
	// The menu's items, and any dividers between them.
	children: ReactNode;
};
