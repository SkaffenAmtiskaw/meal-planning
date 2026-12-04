'use client';

import type { ReactElement } from 'react';

import { IconCalendar } from '@tabler/icons-react';

import { useMealDayMarks } from '#calendar/_hooks/useCalendarMeals';
import { DateFieldTrigger, DatePickerPopover } from '@/_components';
import { formatDate } from '@/_utils/formatDate';

type Props = {
	// An ISO date, or '' while the meal has no date.
	value: string;
	onChange: (date: string) => void;
	autoFocus?: boolean;
};

/**
 * The meal's Date field: a button showing the short date, which opens the
 * date picker with meal dots and a Today button.
 */
export function MealDateField({
	value,
	onChange,
	autoFocus,
}: Props): ReactElement {
	const mealDayMarks = useMealDayMarks();

	return (
		<DatePickerPopover
			value={value === '' ? null : value}
			onChange={onChange}
			{...mealDayMarks}
			withTodayFooter
			name="Date"
			sheetTitle="Choose day"
			renderTrigger={({ onClick }) => (
				<DateFieldTrigger
					label="Date"
					withAsterisk
					leftSection={<IconCalendar size={16} />}
					onClick={onClick}
					autoFocus={autoFocus}
					// A modal that opens with the form focuses its first control once its box is open, which would take focus from here.
					data-autofocus={autoFocus || undefined}
				>
					{value !== '' && formatDate(value, 'shortWeekdayMonthDay')}
				</DateFieldTrigger>
			)}
		/>
	);
}
