import type { CalendarMeal } from '#calendar/_components/Calendar';
import type { MealFocusRequest } from '#calendar/_hooks/useCalendarFocus';
import type { DatePickerPopoverProps } from '@/_components';

type PickerTrigger = Parameters<DatePickerPopoverProps['renderTrigger']>[0];

// What a meal's date picker, such as Move to… or Duplicate…, takes from the place that shows it.
export type MealPickerProps = {
	meal: CalendarMeal;
	plannerId: string;
	// Sends focus to the meal, on the day given, once the action is done.
	returnFocus: (days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>) => void;
	/**
	 * Draws the button that opens the picker, so each place gives it its own
	 * look. `busy` is true while the pick is saving.
	 */
	renderTrigger: (
		trigger: PickerTrigger & { busy: boolean },
	) => ReturnType<DatePickerPopoverProps['renderTrigger']>;
	position?: DatePickerPopoverProps['position'];
};
