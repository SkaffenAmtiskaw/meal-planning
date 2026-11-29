'use client';

import type { ReactElement } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';

type Props = {
	meal: CalendarMeal;
};

/** The meal modal's Move to… button. */
export function MoveMealButton({ meal }: Props): ReactElement {
	return (
		<MealDatePickerButton
			label="Move to"
			mealDate={meal.date}
			busy={false}
			onPick={() => undefined}
		>
			Move to…
		</MealDatePickerButton>
	);
}
