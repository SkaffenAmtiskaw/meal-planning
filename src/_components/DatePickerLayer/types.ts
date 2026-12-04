import type { ReactElement } from 'react';

import type { PopoverProps } from '@mantine/core';

import type { AdaptivePopoverNaming } from '../AdaptivePopover';
import type { DatePickerPanelProps } from '../DatePickerPanel';

export type DatePickerLayerProps = DatePickerPanelProps &
	AdaptivePopoverNaming & {
		opened: boolean;
		// Called on every close: a pick, Esc or a click outside.
		onClose: () => void;
		// Where the desktop popover opens against its anchor, such as "top-start". Mantine's default is below.
		position?: PopoverProps['position'];
		// The element the desktop popover opens against. It has to take a ref, since the popover anchors to it.
		anchor: ReactElement;
	};
