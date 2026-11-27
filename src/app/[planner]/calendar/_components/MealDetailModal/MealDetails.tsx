import { Stack, Text } from '@mantine/core';

import type { CalendarMeal } from '../Calendar';
import { dishSource } from '../_utils/dishSource';
import { isCookbookReference } from '../_utils/isCookbookReference';
import { DishLink } from '../DishLink/DishLink';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

export const MealDetails = ({ meal, plannerId }: Props) => (
	<Stack gap="xs">
		{meal.dishes.map((dish) => {
			const source = dishSource(dish, plannerId);

			return (
				<div key={dish._id}>
					<DishLink dish={dish} plannerId={plannerId} />
					{isCookbookReference(source) && (
						<Text size="xs" c="dimmed">
							{source.text}
						</Text>
					)}
					{dish.note && (
						<Text size="xs" c="dimmed">
							{dish.note}
						</Text>
					)}
				</div>
			);
		})}
	</Stack>
);
