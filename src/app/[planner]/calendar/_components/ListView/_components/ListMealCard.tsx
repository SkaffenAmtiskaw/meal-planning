import type { ReactElement } from 'react';

import { Box, Flex } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealCard } from '#calendar/_components/MealCard/MealCard';

import { DesktopMealCardActions } from './DesktopMealCardActions';
import { DragHandle } from './DragHandle';

interface ListMealCardProps {
	meal: CalendarMeal;
	plannerId: string;
}

// A meal on the desktop list: the drag dots, then the card with its actions in the top line.
export function ListMealCard({
	meal,
	plannerId,
}: ListMealCardProps): ReactElement {
	return (
		<Flex>
			<DragHandle />
			<Box flex={1}>
				<MealCard
					meal={meal}
					plannerId={plannerId}
					headerActions={
						<DesktopMealCardActions meal={meal} plannerId={plannerId} />
					}
				/>
			</Box>
		</Flex>
	);
}
