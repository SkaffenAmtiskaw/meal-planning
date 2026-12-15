import type { ReactElement } from 'react';

import { Box, Center, Group, Paper, Stack } from '@mantine/core';

import type { DateTime } from 'luxon';

import { NumberMark } from '@/_components';
import { formatDate } from '@/_utils/formatDate';

import type { MobileMonthGridMeal } from './types';
import styles from './MobileMonthGridDayCell.module.css';

import type { RovingGridFocusDayProps } from '../_hooks/types';

const MAX_MEAL_DOTS = 3;

interface MobileMonthGridDayCellProps {
	day: DateTime;
	isToday: boolean;
	isSelected: boolean;
	isCurrentMonth: boolean;
	meals: MobileMonthGridMeal[];
	dayProps: RovingGridFocusDayProps;
	onSelect: () => void;
}

export function MobileMonthGridDayCell({
	day,
	isToday,
	isSelected,
	isCurrentMonth,
	meals,
	dayProps,
	onSelect,
}: MobileMonthGridDayCellProps): ReactElement {
	return (
		<Paper
			component="button"
			type="button"
			data-testid="mobile-day-cell"
			w="100%"
			p={0}
			bd={0}
			bg="transparent"
			className={styles.dayCell}
			aria-label={`${formatDate(day, 'monthDay')}, ${meals.length} meals`}
			aria-pressed={isSelected}
			aria-current={isToday ? 'date' : undefined}
			{...dayProps}
			onClick={onSelect}
		>
			<Stack gap={3} align="center">
				<Center>
					<NumberMark
						ring={isToday}
						filled={isSelected}
						muted={!isCurrentMonth}
					>
						{day.day}
					</NumberMark>
				</Center>

				<Group
					gap={4}
					justify="center"
					wrap="nowrap"
					className={styles.dots}
					aria-hidden
				>
					{meals.slice(0, MAX_MEAL_DOTS).map((meal) => (
						<Box
							key={meal.id}
							className={styles.dot}
							// The dot takes its meal's tag color, which is data rather than a theme color.
							style={{ backgroundColor: meal.color }}
							aria-hidden
						/>
					))}
				</Group>
			</Stack>
		</Paper>
	);
}
