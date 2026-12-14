import type { MealFocusRequest } from '#calendar/_components/_hooks/useCalendarFocus';

// Sends focus back after an action on a meal, given the meal's day and the day to try if the meal isn't there.
export type MealFocusReturn = (
	days: Pick<MealFocusRequest, 'date' | 'fallbackDate'>,
) => void;
