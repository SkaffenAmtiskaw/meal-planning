'use client';

import { ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';

import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';

import { focusDish } from './_utils/focusDish';

/**
 * The trash icon. Changing your mind about a dish is a normal part of planning, so it deletes at once.
 * The button goes with its row, so the cursor moves to the next dish, or the previous one if this was the last.
 */
export const DeleteDishButton = () => {
	const { dish, index } = useDish();
	const { dishes, deleteDish } = useMealDishes();

	// The button shows only while the meal has another dish, so there's always a neighbour.
	const deleteThisDish = () => {
		focusDish((dishes[index + 1] ?? dishes[index - 1]).key);
		deleteDish(dish.key);
	};

	return (
		<ActionIcon
			variant="subtle"
			color="red"
			size="input-sm"
			aria-label="Delete dish"
			onClick={deleteThisDish}
		>
			<IconTrash size={18} />
		</ActionIcon>
	);
};
