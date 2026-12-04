'use client';

import { cloneElement, type ReactElement } from 'react';

import { useDisclosure } from '@mantine/hooks';

import type { DatePickerPopoverProps } from './types';

import { DatePickerLayer } from '../DatePickerLayer';

/**
 * Opens a date picker from the trigger it renders: a popover on desktop and a
 * bottom sheet on phones. A pick calls onChange and closes the picker.
 */
export function DatePickerPopover({
	renderTrigger,
	...props
}: DatePickerPopoverProps): ReactElement {
	const [opened, { toggle, close }] = useDisclosure(false);

	return (
		<DatePickerLayer
			{...props}
			opened={opened}
			onClose={close}
			anchor={cloneElement(renderTrigger({ opened, onClick: toggle }), {
				'aria-haspopup': 'dialog',
				'aria-expanded': opened,
			})}
		/>
	);
}
