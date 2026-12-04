'use client';

import type { ReactElement } from 'react';

import { useDuplicateMeal } from '#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal';
import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DatePickerLayer, type DatePickerLayerProps } from '@/_components';

type DuplicateMealLayerProps = Pick<
	DatePickerLayerProps,
	'opened' | 'onClose' | 'anchor'
> & {
	meal: CalendarMeal;
	plannerId: string;
	// Sends focus to the meal, on the day given, when the bar goes away.
	returnFocus: MealFocusReturn;
};

/**
 * Duplicate… opened by something other than its own button, such as a menu
 * item: picking a day copies the meal there, after that day's meals, the
 * meal's own day included. The picker closes on the pick, and the bar says
 * how the copy went once it's done.
 */
export function DuplicateMealLayer({
	meal,
	plannerId,
	returnFocus,
	opened,
	onClose,
	anchor,
}: DuplicateMealLayerProps): ReactElement {
	const pickerProps = useMealDatePickerProps('Duplicate to', meal.date);
	const { duplicateTo } = useDuplicateMeal({ plannerId, meal, returnFocus });

	return (
		<DatePickerLayer
			{...pickerProps}
			opened={opened}
			onClose={onClose}
			anchor={anchor}
			onChange={duplicateTo}
		/>
	);
}
