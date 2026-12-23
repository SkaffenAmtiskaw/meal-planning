import type { MealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import type { DatePickerPopoverProps } from '@/_components';

type PickerTrigger = Parameters<DatePickerPopoverProps['renderTrigger']>[0];

// What a meal's date picker that draws its own button takes from the place that shows it. Every such picker takes the same props, so any card or footer can draw any of them.
export type MealPickerProps = {
	meal: CalendarMeal;
	plannerId: string;
	// The button that opens the picker, and what sends focus back to it or to the meal once the action is done.
	focusReturn: MealFocusReturn;
	/**
	 * Draws the button that opens the picker, so each place gives it its own
	 * look. `busy` is true while the pick is saving.
	 */
	renderTrigger: (
		trigger: PickerTrigger & { busy: boolean },
	) => ReturnType<DatePickerPopoverProps['renderTrigger']>;
	position?: DatePickerPopoverProps['position'];
};
