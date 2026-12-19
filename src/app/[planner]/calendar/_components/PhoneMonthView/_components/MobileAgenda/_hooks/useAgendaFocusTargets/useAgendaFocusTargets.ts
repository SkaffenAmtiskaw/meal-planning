'use client';

import type { RefObject } from 'react';

import { useRegisterCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';

/**
 * Lets code outside the phone month agenda send focus to a meal's card, one of
 * its card's buttons or the day inside the agenda. A meal a save has just
 * moved off the day on show leaves focus on that day.
 */
export const useAgendaFocusTargets = (
	regionRef: RefObject<HTMLElement | null>,
): void => {
	useRegisterCalendarFocus({
		focusMeal: (request) =>
			focusMealOrDay(regionFocusLookups(regionRef.current), request),
		focusDay: (date) => regionFocusLookups(regionRef.current).focusDay(date),
	});
};
