'use client';

import type { ReactElement } from 'react';

import { useDuplicateMeal } from '#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal';
import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import type { MealPickerProps } from '#calendar/_components/types';
import { DatePickerPopover } from '@/_components';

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
	const pickerProps = useMealDatePickerProps('Duplicate to', meal.date);
	const { duplicateTo, duplicating } = useDuplicateMeal({
		plannerId,
		meal,
		returnFocus,
	});

	return (
		<DatePickerPopover
			{...pickerProps}
			onChange={duplicateTo}
			position={position}
			renderTrigger={(trigger) =>
				renderTrigger({ ...trigger, busy: duplicating })
			}
		/>
	);
}
