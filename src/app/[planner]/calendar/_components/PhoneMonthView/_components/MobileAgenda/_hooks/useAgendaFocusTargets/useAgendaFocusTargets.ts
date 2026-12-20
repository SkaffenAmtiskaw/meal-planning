'use client';

import type { RefObject } from 'react';

import type { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';

/**
 * Lets code outside the phone month agenda send focus to a meal's card, one of
 * its card's buttons or the day inside the agenda. A meal a save has just
 * moved off the day on show leaves focus on that day. Only the selected day
 * counts as on screen, because every other day is just a cell in the month
 * grid, with its meals out of sight.
 */
export const useAgendaFocusTargets = (
	regionRef: RefObject<HTMLElement | null>,
	selectedDate: DateTime,
): void => {
	const selectedIsoDate = selectedDate.toISODate() as string;

	useRegisterCalendarFocus({
		focusMeal: (request) =>
			focusMealOrDay(regionFocusLookups(regionRef.current), request),
		focusDay: (date) => regionFocusLookups(regionRef.current).focusDay(date),
		isDayOnScreen: (date) => date === selectedIsoDate,
		focusSelectedDay: () =>
			regionFocusLookups(regionRef.current, { preventScroll: true }).focusDay(
				selectedIsoDate,
			),
	});
};
