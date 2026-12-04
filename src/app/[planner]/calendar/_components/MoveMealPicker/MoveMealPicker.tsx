'use client';

import type { ReactElement } from 'react';

import type { MealPickerProps } from '../types';
import { MealDatePickerLayer } from '../MealDatePickerLayer/MealDatePickerLayer';
import { useMoveMeal } from './_hooks/useMoveMeal/useMoveMeal';

/**
 * Move to…: picking another day moves the meal there. The caller draws the
 * button that opens the picker.
 */
export function MoveMealPicker({
	meal,
	plannerId,
	returnFocus,
	renderTrigger,
	position,
}: MealPickerProps): ReactElement {
	const { moveTo, moving } = useMoveMeal({ plannerId, meal, returnFocus });

	return (
		<MealDatePickerLayer
			label="Move to"
			mealDate={meal.date}
			onPick={moveTo}
			position={position}
			renderTrigger={(trigger) => renderTrigger({ ...trigger, busy: moving })}
		/>
	);
}
