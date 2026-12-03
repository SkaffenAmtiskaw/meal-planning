import type { ReactElement } from 'react';

import { Box, Group, Paper, Text } from '@mantine/core';

import { TAG_COLORS } from '@/_theme/colors';

import type { MealCardProps } from './types';

import { FOCUS_MARKERS } from '../_utils/focusMarkers';
import { MealDishList } from './_components/MealDishList/MealDishList';

export function MealCard({
	meal,
	plannerId,
	headerActions,
	footerActions,
}: MealCardProps): ReactElement {
	return (
		<Paper
			withBorder
			radius="md"
			pt={9}
			pb={11}
			px="sm"
			data-testid="meal-card"
			// Focus moves here after an action takes it off the card's own buttons.
			{...{ [FOCUS_MARKERS.mealCard]: meal.id }}
			tabIndex={-1}
			// The rail's color comes from the meal, which no theme value or Paper prop can set.
			style={{ borderLeft: `4px solid ${TAG_COLORS[meal.color].border}` }}
		>
			<Group justify="space-between" wrap="nowrap" gap="sm">
				<Box miw={0}>
					<Text size="sm" fw={600} c="navy">
						{meal.name}
					</Text>
					{meal.description && (
						<Text size="xs" c="var(--text-muted)">
							{meal.description}
						</Text>
					)}
				</Box>
				{headerActions}
			</Group>
			{meal.dishes.length > 0 && (
				<MealDishList dishes={meal.dishes} plannerId={plannerId} />
			)}
			{footerActions}
		</Paper>
	);
}
