'use client';

import { Button, Text } from '@mantine/core';

import { useMealDishes } from '#calendar/_components/_hooks/useMealForm';
import { formatDishCount } from '#calendar/_components/_utils/formatDishCount';
import { ActionBar } from '@/_components';

import { AddMealSubmitButton } from '../AddMealSubmitButton/AddMealSubmitButton';

type Props = {
	saving: boolean;
	onCancel: () => void;
};

/** Add Meal's desktop footer: the dish count, read from the form it sits in, then Cancel and Add Meal. */
export const AddMealFooter = ({ saving, onCancel }: Props) => {
	const { dishCount } = useMealDishes();

	return (
		<ActionBar
			left={
				<Text size="sm" c="var(--text-muted)">
					{`${formatDishCount(dishCount)} on this meal`}
				</Text>
			}
			right={
				<>
					<Button variant="subtle" onClick={onCancel}>
						Cancel
					</Button>
					<AddMealSubmitButton saving={saving} />
				</>
			}
		/>
	);
};
