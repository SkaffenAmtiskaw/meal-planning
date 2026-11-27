import { Box, Group, Stack, Text } from '@mantine/core';

import { dishSource } from '#calendar/_components/_utils/dishSource';
import { DishLink } from '#calendar/_components/DishLink/DishLink';
import { DishNote } from '#calendar/_components/DishNote/DishNote';
import { DishSourceMark } from '#calendar/_components/DishSourceMark/DishSourceMark';
import type { ResolvedDish } from '#calendar/_utils/types';

type Props = {
	dish: ResolvedDish;
	plannerId: string;
};

// One dish in the meal modal: its mark, its name, where it comes from, then its note.
export const MealModalDishRow = ({ dish, plannerId }: Props) => {
	const source = dishSource(dish, plannerId);

	return (
		<Group align="flex-start" gap="sm" wrap="nowrap" py="sm">
			<Box display="flex" mt={8}>
				<DishSourceMark kind={source.kind} />
			</Box>
			<Stack gap={4}>
				<Group gap={6} align="baseline" wrap="wrap">
					<DishLink dish={dish} plannerId={plannerId} size="md" fw={600} />
					{source.kind !== 'none' && (
						<Text size="sm" fs="italic" c="var(--text-muted)" span>
							{source.text}
						</Text>
					)}
				</Group>
				<DishNote note={dish.note} size="sm" />
			</Stack>
		</Group>
	);
};
