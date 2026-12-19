import { Box, Stack, Text } from '@mantine/core';

import type { MonthGridMeal, MonthGridProps } from './types';

import type { ItemKeyboardProps } from '../_hooks/types';

const MAX_VISIBLE_MEALS = 2;

interface MonthGridDayMealsProps {
	meals: MonthGridMeal[];
	getItemProps: (itemId: string) => ItemKeyboardProps;
	renderMeal: MonthGridProps['renderMeal'];
}

export function MonthGridDayMeals({
	meals,
	getItemProps,
	renderMeal,
}: MonthGridDayMealsProps) {
	if (meals.length === 0) return null;

	const visibleMeals = meals.slice(0, MAX_VISIBLE_MEALS);
	const overflowCount = meals.length - visibleMeals.length;

	return (
		<Stack gap="xs" mt="xs">
			{visibleMeals.map((meal) => (
				// A click on a meal mustn't also reach the day's click, which moves the tab stop to the day.
				<Box key={meal.id} onClick={(e) => e.stopPropagation()}>
					{renderMeal(meal, getItemProps(meal.id))}
				</Box>
			))}
			{overflowCount > 0 && (
				<Text size="xs" c="gray.5">
					+{overflowCount} more
				</Text>
			)}
		</Stack>
	);
}
