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
		// The original stays where it was, so focus goes back to it.
		returnFocus: () =>
			returnFocus({ date: meal.date, fallbackDate: meal.date }),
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
