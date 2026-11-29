import type { ReactElement } from 'react';

import { Box, Paper, Text } from '@mantine/core';

import { TAG_COLORS } from '@/_theme/colors';
import focusClasses from '@/_theme/focus.module.css';

import type { CalendarMeal } from '../Calendar';
import { DishLink } from '../DishLink/DishLink';

interface WeekMealCardProps {
	meal: CalendarMeal;
	plannerId: string;
	onClick?: () => void;
	tabIndex?: number;
	ref?: React.Ref<HTMLButtonElement>;
}

export function WeekMealCard({
	meal,
	plannerId,
	onClick,
	tabIndex,
	ref,
}: WeekMealCardProps): ReactElement {
	const { bg, text, border } = TAG_COLORS[meal.color];

	return (
		<Paper
			component="button"
			type="button"
			p="xs"
			w="100%"
			ta="left"
			data-testid="week-meal-card"
			className={focusClasses.focusRing}
			bg={bg}
			c={text}
			bd={`1px solid ${border}`}
			// The card opens its meal, so it shows the pointer, but Mantine has no prop for the cursor.
			style={{ cursor: 'pointer' }}
			onClick={onClick}
			tabIndex={tabIndex}
			ref={ref}
		>
			{/* The theme gives Text its own navy, so each line takes the meal's text color again. */}
			<Text fw={700} size="sm" c={text}>
				{meal.name}
			</Text>
			{meal.description && (
				<Text size="xs" c={text}>
					{meal.description}
				</Text>
			)}
			{meal.dishes.map((dish) => (
				<Box key={dish._id} c={text}>
					<DishLink dish={dish} plannerId={plannerId} tabIndex={-1} />
				</Box>
			))}
		</Paper>
	);
}
