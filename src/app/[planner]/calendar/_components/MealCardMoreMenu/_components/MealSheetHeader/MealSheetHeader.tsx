import type { ReactElement } from 'react';

import { Box, Divider, Text } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { formatDate } from '@/_utils/formatDate';

interface MealSheetHeaderProps {
	meal: CalendarMeal;
}

// The top of a meal's phone menu sheet: which meal its actions act on.
export function MealSheetHeader({ meal }: MealSheetHeaderProps): ReactElement {
	return (
		<Box mx="md" pt="sm">
			<Text fw={700} fz="lg">
				{meal.name}
			</Text>
			<Text fz="sm" c="dimmed">
				{formatDate(meal.date, 'shortWeekdayMonthDay')}
			</Text>
			<Divider mt="sm" />
		</Box>
	);
}
