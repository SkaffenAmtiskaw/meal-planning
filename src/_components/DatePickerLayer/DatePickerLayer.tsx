'use client';

import type { ReactElement } from 'react';

import type { DatePickerLayerProps } from './types';

import { AdaptivePopover } from '../AdaptivePopover';
import { DatePickerPanel } from '../DatePickerPanel';

/**
 * A date picker that something else opens and closes: a popover against its
 * anchor on desktop and a bottom sheet on phones. A pick calls onChange, then
 * onClose.
 */
export function DatePickerLayer({
	opened,
	onClose,
	anchor,
	position,
	onChange,
	...props
}: DatePickerLayerProps): ReactElement {
	const { title, name, sheetTitle, ...panelProps } = props;

	return (
		<AdaptivePopover
			opened={opened}
			onClose={onClose}
			anchor={anchor}
			position={position}
			{...(props.title === undefined
				? { name: props.name, sheetTitle: props.sheetTitle }
				: { title: props.title })}
		>
			<DatePickerPanel
				{...panelProps}
				onChange={(date) => {
					onChange(date);
					onClose();
				}}
			/>
		</AdaptivePopover>
	);
}
