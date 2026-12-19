'use client';

import { Box, Stack } from '@mantine/core';

import type { DateTime } from 'luxon';

import { MoreMealsButton } from './MoreMealsButton';
import type { MonthGridMeal, MonthGridProps } from './types';

import type { ItemKeyboardProps } from '../_hooks/types';

const MAX_VISIBLE_MEALS = 2;

interface MonthGridDayMealsProps {
	day: DateTime;
	meals: MonthGridMeal[];
	getItemProps: (itemId: string) => ItemKeyboardProps;
	renderMeal: MonthGridProps['renderMeal'];
}

export function MonthGridDayMeals({
	day,
	meals,
	getItemProps,
	renderMeal,
}: MonthGridDayMealsProps) {
	if (meals.length === 0) return null;

	const visibleMeals = meals.slice(0, MAX_VISIBLE_MEALS);
	const overflowCount = meals.length - visibleMeals.length;

	// A click on an item mustn't also reach the day's click, which moves the tab stop to the day.
	const keepFromDay = (e: React.MouseEvent) => e.stopPropagation();

	return (
		<Stack gap="xs" mt="xs">
			{visibleMeals.map((meal) => (
				<Box key={meal.id} onClick={keepFromDay}>
					{renderMeal(meal, getItemProps(meal.id))}
				</Box>
			))}
			{overflowCount > 0 && (
				// Only as wide as its text, so a click beside it is still a click on the day.
				<Box w="fit-content" onClick={keepFromDay}>
					<MoreMealsButton
						day={day}
						count={overflowCount}
						{...getItemProps(`more-${day.toISODate()}`)}
					/>
				</Box>
			)}
		</Stack>
	);
}
