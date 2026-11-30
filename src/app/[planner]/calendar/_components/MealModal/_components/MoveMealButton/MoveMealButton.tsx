'use client';

import { type ReactElement, useCallback, useRef } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useCalendarGridFocus } from '#calendar/_hooks/useCalendarGridFocus';

import { useMoveMeal } from '../../_hooks/useMoveMeal/useMoveMeal';
import { MealDatePickerButton } from '../MealDatePickerButton/MealDatePickerButton';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

/**
 * The meal modal's Move to… button. Picking another day moves the meal there.
 * Picking the meal's own day only closes the picker.
 */
export function MoveMealButton({ meal, plannerId }: Props): ReactElement {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const { focusMeal } = useCalendarGridFocus();
	// While the modal is open focus comes back to this button. Once it has closed, React has cleared the ref, so focus goes to the meal's card.
	const returnFocus = useCallback(
		(target: { date: string; fallbackDate: string }) => {
			if (buttonRef.current) {
				buttonRef.current.focus();
			} else {
				focusMeal({ mealId: meal.id, ...target });
			}
		},
		[focusMeal, meal.id],
	);
	const { moveTo, moving } = useMoveMeal({
		plannerId,
		mealId: meal.id,
		returnFocus,
	});

	return (
		<MealDatePickerButton
			ref={buttonRef}
			label="Move to"
			mealDate={meal.date}
			busy={moving}
			onPick={(date) => {
				if (date !== meal.date) moveTo(meal.date, date);
			}}
		>
			Move to…
		</MealDatePickerButton>
	);
}
