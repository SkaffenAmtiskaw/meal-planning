'use client';

import type { ReactElement } from 'react';

import { MealDatePickerLayer } from '#calendar/_components/MealDatePickerLayer/MealDatePickerLayer';
import type { MealPickerProps } from '#calendar/_components/types';

import { useDuplicateMeal } from './_hooks/useDuplicateMeal/useDuplicateMeal';

/**
 * Duplicate…: picking a day copies the meal there, after that day's meals,
 * the meal's own day included. The caller draws the button that opens the
 * picker.
 */
export function DuplicateMealPicker({
	meal,
	plannerId,
	returnFocus,
	renderTrigger,
	position,
}: MealPickerProps): ReactElement {
	const { duplicateTo, duplicating } = useDuplicateMeal({
		plannerId,
		meal,
		returnFocus,
	});

	return (
		<MealDatePickerLayer
			label="Duplicate to"
			mealDate={meal.date}
			onPick={duplicateTo}
			position={position}
			renderTrigger={(trigger) =>
				renderTrigger({ ...trigger, busy: duplicating })
			}
		/>
	);
}
