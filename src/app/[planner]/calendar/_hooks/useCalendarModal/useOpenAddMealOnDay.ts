'use client';

import type { DateTime } from 'luxon';

import { useCalendarModal } from './useCalendarModal';

/**
 * Returns a function that opens Add Meal with the given day filled in, so
 * every button that adds a meal to a day opens it the same way.
 */
export const useOpenAddMealOnDay = (date: DateTime): (() => void) => {
	const { open } = useCalendarModal();

	return () => open('add_meal', { initialDate: date.toISODate() ?? undefined });
};
