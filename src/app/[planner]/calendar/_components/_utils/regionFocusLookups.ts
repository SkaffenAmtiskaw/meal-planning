import { focusInRegion } from '@/_utils/focusInRegion';

import { markerSelector } from './markerSelector';
import { mealTargetSelector } from './mealTargetSelector';
import type { MealFocusLookups } from './types';

/**
 * Finds a meal's target or a day in the region by the marker each carries on
 * the page, for a view that draws its days and cards as plain elements. With
 * `preventScroll`, focus leaves the region's scroll position as it is.
 */
export const regionFocusLookups = (
	region: HTMLElement | null,
	options: { preventScroll?: boolean } = {},
): MealFocusLookups => ({
	focusMealTarget: (kind, mealId) =>
		focusInRegion(region, mealTargetSelector(kind, mealId), options),
	focusDay: (date) => {
		focusInRegion(region, markerSelector('day', date), options);
	},
});
