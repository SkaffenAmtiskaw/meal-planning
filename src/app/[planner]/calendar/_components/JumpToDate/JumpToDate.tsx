'use client';

import type { ReactElement } from 'react';

import { DateTime } from 'luxon';

import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { DatePickerPopover, type DatePickerPopoverProps } from '@/_components';

import { useCalendarContext } from '../Calendar';
import { useMealDayMarks } from '../../_hooks/useCalendarMeals';

/**
 * Opens a date picker from the trigger it renders, with the date in view
 * selected and a dot on each day with meals, and takes the calendar to the
 * date picked.
 */
export function JumpToDate({
	renderTrigger,
}: Pick<DatePickerPopoverProps, 'renderTrigger'>): ReactElement {
	const { selectedDate } = useCalendarContext();
	const goToDate = useGoToDate();
	const mealDayMarks = useMealDayMarks();

	return (
		<DatePickerPopover
			value={selectedDate.toISODate()}
			{...mealDayMarks}
			name="Date"
			sheetTitle="Jump to date"
			onChange={(date) => goToDate(DateTime.fromISO(date))}
			renderTrigger={renderTrigger}
		/>
	);
}
