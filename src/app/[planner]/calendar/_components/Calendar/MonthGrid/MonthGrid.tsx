'use client';

import { useMemo } from 'react';

import { Box, Paper, SimpleGrid, Skeleton, Text } from '@mantine/core';

import { useToday } from '@/_hooks';

import { MonthGridDayCell } from './MonthGridDayCell';
import { MonthGridDayMeals } from './MonthGridDayMeals';
import { useMonthGridKeyboard } from './useMonthGridKeyboard';
import type { MonthGridMeal, MonthGridProps } from './types';

import { useCalendarContext } from '../CalendarContext';
import { useGridFocusTargets } from '../_hooks/useGridFocusTargets';
import { getMonthGridDates } from '../_utils/getMonthGridDates';
import { WEEKDAY_LABELS } from '../_utils/weekdays';

// The gray background shows through the gap as the lines between days. The weekday labels' grid and the days' grid share it, so each label stays over its column.
const GRID_LINE_WIDTH = '1px';

export function MonthGrid({ meals, renderMeal, onMealClick }: MonthGridProps) {
	const { selectedDate } = useCalendarContext();

	const days = useMemo(() => getMonthGridDates(selectedDate), [selectedDate]);
	const { today, isKnown } = useToday();

	const mealsByDate = useMemo(() => {
		const map = new Map<string, MonthGridMeal[]>();
		for (const meal of meals ?? []) {
			const list = map.get(meal.date) ?? [];
			list.push(meal);
			map.set(meal.date, list);
		}
		return map;
	}, [meals]);

	const { getDayProps, getItemProps, tabStop } = useMonthGridKeyboard({
		days,
		mealsByDate,
		onMealClick,
		selectedDate,
	});
	useGridFocusTargets(tabStop, days, selectedDate);

	return (
		<Box bg="gray.3">
			<SimpleGrid cols={7} spacing={GRID_LINE_WIDTH}>
				{WEEKDAY_LABELS.map((day) => day.toUpperCase()).map((day) => (
					<Paper key={day} p="xs" radius={0}>
						<Text size="sm" c="gray.5" ta="center" fw={500}>
							{day}
						</Text>
					</Paper>
				))}
			</SimpleGrid>

			<Skeleton visible={!isKnown('month')} radius={0}>
				<SimpleGrid cols={7} spacing={GRID_LINE_WIDTH} role="grid">
					{days.map((day, dayIndex) => {
						const isoDate = day.toISODate() as string;
						const dayMeals = mealsByDate.get(isoDate) ?? [];
						return (
							<MonthGridDayCell
								key={isoDate}
								day={day}
								isToday={today !== null && day.hasSame(today, 'day')}
								isCurrentMonth={day.hasSame(selectedDate, 'month')}
								mealCount={dayMeals.length}
								dayProps={getDayProps(dayIndex)}
							>
								<MonthGridDayMeals
									day={day}
									meals={dayMeals}
									getItemProps={(itemId) => getItemProps(dayIndex, itemId)}
									renderMeal={renderMeal}
								/>
							</MonthGridDayCell>
						);
					})}
				</SimpleGrid>
			</Skeleton>
		</Box>
	);
}
