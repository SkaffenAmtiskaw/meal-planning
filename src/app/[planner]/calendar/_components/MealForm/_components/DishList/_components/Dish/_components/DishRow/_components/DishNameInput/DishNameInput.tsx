'use client';

import { TextInput } from '@mantine/core';

import { useMealFormContext } from '#calendar/_components/_hooks/useMealForm';
import { useDish } from '#calendar/_components/MealForm/_components/DishList/_hooks/useDish';

/**
 * The desktop dish name field, bound to the form, since renaming a dish never
 * changes what it links to. A nameless dish draws the field red; the dish shows
 * the message, so the field shows none of its own.
 */
export const DishNameInput = () => {
	const { index, nameError } = useDish();
	const form = useMealFormContext();

	return (
		<TextInput
			aria-label="Dish name"
			placeholder="Dish name"
			flex={1}
			{...form.getInputProps(`dishes.${index}.name`, { withError: false })}
			error={nameError !== null}
			// Where the cursor lands when a dish next to this one is deleted.
			data-dish-focus
		/>
	);
};
