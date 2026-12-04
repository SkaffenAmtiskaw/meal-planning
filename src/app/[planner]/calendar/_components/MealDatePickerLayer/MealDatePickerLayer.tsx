'use client';

import type { ReactElement } from 'react';

import { useMealDayMarks } from '#calendar/_hooks/useCalendarMeals';
import { DatePickerPopover, type DatePickerPopoverProps } from '@/_components';
import { useToday } from '@/_hooks';

import { mealDateShortcuts } from './_utils/mealDateShortcuts';

type Props = Pick<DatePickerPopoverProps, 'renderTrigger' | 'position'> & {
	// What a pick does, such as "Move to": the picker's label, and the sheet's title on phones.
	label: string;
	// The meal's ISO date, selected in the grid and the base for the shortcut cards.
	mealDate: string;
	onPick: (date: string) => void;
};

/**
 * The date picker set up for moving or copying a meal, opened from the
 * trigger the caller draws: its label, shortcut cards from the meal's date,
 * dots on days with meals, and the hint that a meal joins any already there.
 */
export function MealDatePickerLayer({
	label,
	mealDate,
	onPick,
	renderTrigger,
	position,
}: Props): ReactElement {
	// The page can draw before the viewer's day is known, so the cards wait for it.
	const { today } = useToday();
	const mealDayMarks = useMealDayMarks();

	return (
		<DatePickerPopover
			value={mealDate}
			onChange={onPick}
			{...mealDayMarks}
			label={label}
			sheetTitle={label}
			shortcuts={today ? mealDateShortcuts(mealDate, today) : []}
			hint="Dots mark days that already have meals. This one will be added alongside them."
			position={position}
			renderTrigger={renderTrigger}
		/>
	);
}
