import { useMemo } from 'react';

import { useCalendarDays } from './useCalendarDays';

import { usePlannerSavedItems } from '../usePlannerSavedItems';
import { toCalendarMeals } from '../../_utils/toCalendarMeals';

// Everything on the calendar reads its meals here, so it all shows the same meals.
export const useCalendarMeals = () => {
	const calendar = useCalendarDays();
	const savedItems = usePlannerSavedItems();

	return useMemo(
		() => toCalendarMeals(calendar, savedItems),
		[calendar, savedItems],
	);
};
