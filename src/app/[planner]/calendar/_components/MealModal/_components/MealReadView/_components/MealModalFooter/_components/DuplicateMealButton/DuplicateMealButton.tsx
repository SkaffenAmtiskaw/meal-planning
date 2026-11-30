'use client';

import type { ReactElement } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';

import { useMealFocusReturn } from '../../_hooks/useMealFocusReturn/useMealFocusReturn';
import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';
import { useDuplicateMeal } from './_hooks/useDuplicateMeal/useDuplicateMeal';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

/**
 * The meal modal's Duplicate… button. Picking a day copies the meal there,
 * after that day's meals, the meal's own day included.
 */
export function DuplicateMealButton({ meal, plannerId }: Props): ReactElement {
	const { buttonRef, returnFocus } = useMealFocusReturn(meal.id);
	const { duplicateTo, duplicating } = useDuplicateMeal({
		plannerId,
		meal,
		returnFocus,
	});

	return (
		<MealDatePickerButton
			ref={buttonRef}
			label="Duplicate to"
			mealDate={meal.date}
			busy={duplicating}
			onPick={duplicateTo}
		>
			Duplicate…
		</MealDatePickerButton>
	);
}
