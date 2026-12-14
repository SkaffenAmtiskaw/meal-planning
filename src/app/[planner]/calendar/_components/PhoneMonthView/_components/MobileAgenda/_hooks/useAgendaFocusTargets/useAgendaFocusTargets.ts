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
 * Lets code outside the phone month agenda send focus to a meal's card, one of
 * its card's buttons or the day inside the agenda, falling back as
 * `focusMealOrDay` does. Each is found by its marker on the page, so a meal a
 * save has just moved off the day on show leaves focus on that day.
 */
export const useAgendaFocusTargets = (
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
