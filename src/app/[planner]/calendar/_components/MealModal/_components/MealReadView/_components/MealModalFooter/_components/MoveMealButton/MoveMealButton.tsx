'use client';

import type { ReactElement } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { useMealFocusReturn } from '../../_hooks/useMealFocusReturn/useMealFocusReturn';
import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';
import { useMoveMeal } from './_hooks/useMoveMeal/useMoveMeal';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

/**
 * The meal modal's Move to… button. Picking another day moves the meal there.
 * Picking the meal's own day only closes the picker.
 */
export function MoveMealButton({ meal, plannerId }: Props): ReactElement {
	const { buttonRef, returnFocus } = useMealFocusReturn(meal.id);
	const { moveTo, moving } = useMoveMeal({ plannerId, meal, returnFocus });

	return (
		<MealDatePickerButton
			ref={buttonRef}
			label="Move to"
			mealDate={meal.date}
			busy={moving}
			onPick={(date) => {
				if (date !== meal.date) moveTo(date);
			}}
		>
			Move to…
		</MealDatePickerButton>
	);
}
