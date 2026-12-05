'use client';

import type { ReactElement } from 'react';

import { Divider, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

/**
 * A line between groups of items in an AdaptiveMenu: the dropdown's own
 * divider on desktop, or a plain one between the phone sheet's rows.
 */
export function AdaptiveMenuDivider(): ReactElement {
	const isMobile = useIsMobile();

	if (!isMobile) {
		return <Menu.Divider />;
	}

	return <Divider />;
}
