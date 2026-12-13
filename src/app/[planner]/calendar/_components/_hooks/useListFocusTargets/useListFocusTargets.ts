'use client';

import type { RefObject } from 'react';

import {
	focusMealOrDay,
	useRegisterCalendarFocus,
} from '#calendar/_components/_hooks/useCalendarFocus';
import { focusInRegion } from '#calendar/_components/_utils/focusInRegion';
import { markerSelector } from '#calendar/_components/_utils/markerSelector';
import { mealTargetSelector } from '#calendar/_components/_utils/mealTargetSelector';

/**
 * Lets code outside a calendar view send focus to a meal's card, one of its
 * card's buttons or a day inside the view's region, falling back as
 * `focusMealOrDay` does. Each is found by its marker on the page, so a meal a
 * save has just moved is found under its new day.
 */
export const useListFocusTargets = (
	regionRef: RefObject<HTMLElement | null>,
): void => {
	useRegisterCalendarFocus({
		focusMeal: (request) =>
			focusMealOrDay(
				{
					focusMealTarget: (kind, mealId) =>
						focusInRegion(regionRef.current, mealTargetSelector(kind, mealId)),
					focusDay: (date) =>
						focusInRegion(regionRef.current, markerSelector('day', date)),
				},
				request,
			),
	});
};
