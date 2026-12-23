'use client';

import type { ReactElement } from 'react';

import { Menu, type MenuProps } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';

import { LayerProvider, useLayer } from '@/_hooks';

// The list of open layers runs these.
type DropdownMenuProps = Omit<
	MenuProps,
	'closeOnEscape' | 'closeOnClickOutside' | 'onDismiss' | 'zIndex'
>;

/**
 * Mantine's `Menu`, joined to the app's list of open layers, so Esc or a click
 * outside closes only the menu. It takes `Menu`'s props and children, and needs
 * no open state from its caller, so a Server Component can draw one.
 */
export function DropdownMenu({
	opened,
	defaultOpened,
	onChange,
	children,
	...props
}: DropdownMenuProps): ReactElement {
	const [isOpened, setOpened] = useUncontrolled({
		value: opened,
		defaultValue: defaultOpened,
		finalValue: false,
		onChange,
	});
	const layer = useLayer({ opened: isOpened, onClose: () => setOpened(false) });

	return (
		<Menu
			{...props}
			{...layer.props}
			opened={isOpened}
			onChange={setOpened}
			onDismiss={layer.close}
		>
			<LayerProvider value={layer}>{children}</LayerProvider>
		</Menu>
	);
}
