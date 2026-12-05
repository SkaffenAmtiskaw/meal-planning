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
		// Whether closing puts focus back on what had it when the picker opened. Its opener turns it off when that element is gone by then.
		restoreFocus?: boolean;
		// The element the desktop popover opens against. It has to take a ref, since the popover anchors to it.
		anchor: ReactElement;
	};
