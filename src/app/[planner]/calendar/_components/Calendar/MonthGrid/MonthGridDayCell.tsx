'use client';

import type { ReactNode } from 'react';

import { Center, Paper } from '@mantine/core';

import type { DateTime } from 'luxon';

import { NumberMark } from '@/_components';
import { formatDate } from '@/_utils/formatDate';

import type { DayKeyboardProps } from '../_hooks/types';

interface MonthGridDayCellProps {
	day: DateTime;
	isToday: boolean;
	isCurrentMonth: boolean;
	// Read out as part of the day's name.
	mealCount: number;
	dayProps: DayKeyboardProps;
	children?: ReactNode;
}

export function MonthGridDayCell({
	day,
	isToday,
	isCurrentMonth,
	mealCount,
	dayProps,
	children,
}: MonthGridDayCellProps) {
	const ariaLabel =
		mealCount > 0
			? `${formatDate(day, 'monthDay')}, ${mealCount} meals`
			: undefined;

	return (
		<Paper
			role="gridcell"
			data-testid="day-cell"
			p="xs"
			radius={0}
			mih={100}
			aria-label={ariaLabel}
			aria-current={isToday ? 'date' : undefined}
			{...dayProps}
		>
			<Center>
				<NumberMark ring={isToday} muted={!isCurrentMonth}>
					{day.day}
				</NumberMark>
			</Center>
			{children}
		</Paper>
	);
}
