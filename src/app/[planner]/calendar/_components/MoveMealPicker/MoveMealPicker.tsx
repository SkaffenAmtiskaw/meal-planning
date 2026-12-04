'use client';

import type { ReactElement } from 'react';

import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import type { MealPickerProps } from '#calendar/_components/types';
import { DatePickerPopover } from '@/_components';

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
	const pickerProps = useMealDatePickerProps('Move to', meal.date);
	const { moveTo, moving } = useMoveMeal({ plannerId, meal, returnFocus });

	return (
		<DatePickerPopover
			{...pickerProps}
			onChange={moveTo}
			position={position}
			renderTrigger={(trigger) => renderTrigger({ ...trigger, busy: moving })}
		/>
	);
}
