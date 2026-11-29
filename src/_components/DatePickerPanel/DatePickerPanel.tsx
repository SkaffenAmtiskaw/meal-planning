'use client';

import type { ReactElement } from 'react';

import { Divider, Stack, Text } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import type { DatePickerPanelProps } from './types';

import { DatePickerGrid } from '../DatePickerGrid';
import { DateShortcutCards } from './_components/DateShortcutCards/DateShortcutCards';
import { TodayFooter } from './_components/TodayFooter/TodayFooter';

/**
 * The date picker's content: a month of days to pick from, with any of its
 * optional parts. It only reports the pick, so its caller decides what a pick
 * does and whether the picker closes.
 */
export function DatePickerPanel({
	value,
	onChange,
	markedDates,
	markedDateLabel,
	label,
	shortcuts = [],
	hint,
	withTodayFooter = false,
}: DatePickerPanelProps): ReactElement {
	// On phones the label is the sheet's title, so the panel doesn't repeat it.
	const isMobile = useIsMobile();

	return (
		<Stack gap="sm">
			{label && !isMobile && (
				<Text fz="md" fw={700}>
					{label}
				</Text>
			)}
			{shortcuts.length > 0 && (
				<>
					<DateShortcutCards shortcuts={shortcuts} onPick={onChange} />
					<Divider />
				</>
			)}
			<DatePickerGrid
				value={value}
				onChange={onChange}
				markedDates={markedDates}
				markedDateLabel={markedDateLabel}
				autoFocusSelected={shortcuts.length === 0}
			/>
			{hint && (
				/**
				 * The design wraps the hint to the grid's width, and the popover is as wide as its
				 * widest line, so a zero width with a full minimum keeps the hint from widening it.
				 */
				<Text fz="xs" c="var(--text-muted)" w={0} miw="100%">
					{hint}
				</Text>
			)}
			{withTodayFooter && <TodayFooter onPick={onChange} />}
		</Stack>
	);
}
