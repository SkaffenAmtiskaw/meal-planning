'use client';

import type { MealPickerProps } from '#calendar/_components/types';
import { useCalendarFocus } from '#calendar/_hooks/useCalendarFocus';

/**
 * Where focus goes after a quick action on a meal's card, such as Move to…:
 * the meal's card, else its day, else the fallback day. The calendar's focus
 * service outlives the card, so this works when the action takes the meal
 * off the list.
 */
export const useMealCardFocusReturn = (
	mealId: string,
): Pick<MealPickerProps, 'returnFocus'> => {
	const { focusMeal } = useCalendarFocus();

	const returnFocus: MealPickerProps['returnFocus'] = (days) => {
		focusMeal({ target: 'card', mealId, ...days });
	};

	return { returnFocus };
};
