import type { ReactElement, ReactNode } from 'react';

import { Divider, Group } from '@mantine/core';

import { ADD_MEAL_FOR_DAY_BUTTON_SIZE } from './_constants';

interface PhoneDayHeaderProps {
	/** The day's label, or a skeleton in its place. */
	label: ReactNode;
	/** Shown at the end of the row, such as the add-meal button. */
	addMealButton?: ReactNode;
}

// A phone list day's header row: its label, a hairline rule, then its add-meal button.
export function PhoneDayHeader({
	label,
	addMealButton,
}: PhoneDayHeaderProps): ReactElement {
	return (
		<Group gap="xs" wrap="nowrap" mih={ADD_MEAL_FOR_DAY_BUTTON_SIZE}>
			{label}
			<Divider flex={1} color="chalk.2" />
			{addMealButton}
		</Group>
	);
}
