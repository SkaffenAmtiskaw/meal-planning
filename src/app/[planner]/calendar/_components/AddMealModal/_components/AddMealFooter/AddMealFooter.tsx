'use client';

import { Box, Button, Text } from '@mantine/core';

import {
	hasRequiredFields,
	useMealDishes,
	useMealFormContext,
} from '#calendar/_components/_hooks/useMealForm';
import { formatDishCount } from '#calendar/_components/_utils/formatDishCount';
import { ActionBar, BusyButton } from '@/_components';
import { useIsMobile } from '@/_hooks';

import classes from './AddMealFooter.module.css';

type Props = {
	saving: boolean;
	onCancel: () => void;
};

/**
 * The dish count, Cancel and Add Meal, read from the form it sits in. A
 * phone's frame has Cancel in its top bar, so on a phone the footer holds only
 * Add Meal.
 */
export const AddMealFooter = ({ saving, onCancel }: Props) => {
	const isMobile = useIsMobile();
	const form = useMealFormContext();
	const { dishCount } = useMealDishes();

	const submit = (
		<BusyButton
			type="submit"
			variant="cta"
			busy={saving}
			disabled={!hasRequiredFields(form.values)}
			fullWidth={isMobile}
		>
			Add Meal
		</BusyButton>
	);

	if (isMobile) {
		return (
			<Box className={classes.phone} p="md">
				{submit}
			</Box>
		);
	}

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
					{submit}
				</>
			}
		/>
	);
};
