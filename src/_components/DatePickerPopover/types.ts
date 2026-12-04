import type { AriaAttributes, ReactElement } from 'react';

import type { AdaptivePopoverNaming } from '../AdaptivePopover';
import type { DatePickerLayerProps } from '../DatePickerLayer';
import type { DatePickerPanelProps } from '../DatePickerPanel';

export type DatePickerPopoverProps = DatePickerPanelProps &
	AdaptivePopoverNaming &
	Pick<DatePickerLayerProps, 'position'> & {
		/**
		 * Renders the element that opens the picker, given whether the picker is
		 * open and the click handler that opens or closes it. The element has to
		 * take a ref, since the desktop popover anchors to it, and pass ARIA
		 * props on to its element, since the picker marks it as opening a dialog.
		 */
		renderTrigger: (trigger: {
			opened: boolean;
			onClick: () => void;
		}) => ReactElement<AriaAttributes>;
	};
