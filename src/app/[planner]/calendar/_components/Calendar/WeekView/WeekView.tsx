'use client';

import { type ReactElement, useMemo } from 'react';

import { Box, Divider, Flex, Paper, Skeleton, Stack } from '@mantine/core';

import { useToday } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import { useWeekViewKeyboard } from './useWeekViewKeyboard';
import { WeekDayLabel } from './WeekDayLabel';
import type { WeekViewMeal, WeekViewProps } from './types';
import styles from './WeekView.module.css';

import { useCalendarContext } from '../CalendarContext';
import { useGridFocusTargets } from '../_hooks/useGridFocusTargets';
import { getWeekDates } from '../_utils/getWeekDates';

export function WeekView({
	meals = [],
	renderMeal,
}: WeekViewProps): ReactElement {
	const { selectedDate } = useCalendarContext();
	const days = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
	const { today, isKnown } = useToday();

	const mealsByDate = useMemo(() => {
		const grouped = new Map<string, WeekViewMeal[]>();

		for (const meal of meals) {
			const existing = grouped.get(meal.date) ?? [];
			existing.push(meal);
			grouped.set(meal.date, existing);
		}

		return grouped;
	}, [meals]);

	const { getDayProps, getItemProps, tabStop } = useWeekViewKeyboard({
		days,
		mealsByDate,
		selectedDate,
	});
	useGridFocusTargets(tabStop, days, selectedDate);

	return (
		<Flex direction="column" h="100%" p="md">
			<Skeleton visible={!isKnown('week')} className={styles.grid} role="grid">
				{days.map((day, index) => {
					const isoDate = day.toISODate() as string;
					const isToday = today !== null && day.hasSame(today, 'day');
					const label = formatDate(day, 'shortWeekdayNumericDate');
					const dayMeals = mealsByDate.get(isoDate) ?? [];
					const ariaLabel =
						dayMeals.length > 0
							? `${label}, ${dayMeals.length} meals`
							: undefined;
					const dayProps = getDayProps(index);

					return (
						<Paper
							key={isoDate}
							role="gridcell"
							p="xs"
							radius={0}
							bg="transparent"
							className={styles.dayColumn}
							data-testid="week-day-column"
							aria-label={ariaLabel}
							aria-current={isToday ? 'date' : undefined}
							{...dayProps}
						>
							<Box className={styles.dayHeader}>
								<WeekDayLabel label={label} isToday={isToday} />
							</Box>
							<Divider my="xs" />
							<Stack gap="xs">
								{dayMeals.map((meal) => (
									<Box key={meal.id} onClick={(e) => e.stopPropagation()}>
										{renderMeal(meal, getItemProps(index, meal.id))}
									</Box>
								))}
							</Stack>
						</Paper>
					);
				})}
			</Skeleton>
		</Flex>
	);
}
