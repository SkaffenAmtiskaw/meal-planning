'use client';

import { useCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import type { SnackbarClose } from '@/_hooks';

/**
 * Where focus goes on the page when × closes a bar about a change to the
 * calendar, so closing it never moves the calendar away from what the user is
 * looking at. It takes the ISO date of the change's day, and what × does when
 * that day is on screen, and gives the bar's `onClose`. With the day off
 * screen, focus goes to the calendar's selected day instead.
 */
export const useKeepPlace = () => {
	const { isDayOnScreen, focusSelectedDay } = useCalendarFocus();

	return (date: string, goBack: () => void): SnackbarClose =>
		() => {
			if (isDayOnScreen(date)) {
				goBack();
			} else {
				focusSelectedDay();
			}
		};
};
