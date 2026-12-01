'use client';

import { ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';

import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';

import { useDish } from '../../_hooks/useDish';

// The trash icon. Changing your mind about a dish is a normal part of planning, so it deletes at once.
export const DeleteDishButton = () => {
	const { dish } = useDish();
	const { deleteDish } = useMealDishes();

	return (
		<ActionIcon
			variant="subtle"
			color="red"
			size="input-sm"
			aria-label="Delete dish"
			onClick={() => deleteDish(dish.key)}
		>
			<IconTrash size={18} />
		</ActionIcon>
	);
};
