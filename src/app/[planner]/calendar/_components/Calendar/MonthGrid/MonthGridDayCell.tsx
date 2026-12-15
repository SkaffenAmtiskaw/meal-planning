'use client';

import { Center, Paper, Stack, Text } from '@mantine/core';

import type { DateTime } from 'luxon';

import { NumberMark } from '@/_components';
import { formatDate } from '@/_utils/formatDate';

import type { DayKeyboardProps, MonthGridMeal, MonthGridProps } from './types';

import type { MealKeyboardProps } from '../_hooks/types';

const MAX_VISIBLE_MEALS = 2;

interface MonthGridDayCellProps {
	day: DateTime;
	isToday: boolean;
	isCurrentMonth: boolean;
	meals: MonthGridMeal[];
	dayProps: DayKeyboardProps;
	getMealProps: (mealId: string) => MealKeyboardProps;
	renderMeal: MonthGridProps['renderMeal'];
}

export function MonthGridDayCell({
	day,
	isToday,
	isCurrentMonth,
	meals,
	dayProps,
	getMealProps,
	renderMeal,
}: MonthGridDayCellProps) {
	const visibleMeals = meals.slice(0, MAX_VISIBLE_MEALS);
	const overflowCount = meals.length - visibleMeals.length;

	const ariaLabel =
		meals.length > 0
			? `${formatDate(day, 'monthDay')}, ${meals.length} meals`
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
			{meals.length > 0 && (
				<Stack gap="xs" mt="xs">
					{visibleMeals.map((meal) => {
						const mealProps = getMealProps(meal.id);
						return (
							// biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: a click on a meal mustn't also reach the day's click, which moves the tab stop to the day
							<div key={meal.id} onClick={(e) => e.stopPropagation()}>
								{renderMeal(meal, mealProps)}
							</div>
						);
					})}
					{overflowCount > 0 && (
						<Text size="xs" c="gray.5">
							+{overflowCount} more
						</Text>
					)}
				</Stack>
			)}
		</Paper>
	);
}
