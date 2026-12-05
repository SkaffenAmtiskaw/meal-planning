'use client';

import { type ReactElement, useContext } from 'react';

import { Divider, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

/**
 * A line between groups of items in an AdaptiveMenu: the dropdown's own
 * divider on desktop, or a plain one between the phone sheet's rows.
 */
export function AdaptiveMenuDivider(): ReactElement {
	const isMobile = useIsMobile();
	const menu = useContext(AdaptiveMenuContext);

	if (!menu) {
		throw new Error('AdaptiveMenuDivider must be used within an AdaptiveMenu');
	}

	if (!isMobile) {
		return <Menu.Divider />;
	}

	return <Divider />;
}
