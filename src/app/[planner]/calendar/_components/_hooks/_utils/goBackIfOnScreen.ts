import type { CalendarFocusView } from '#calendar/_components/_hooks/useCalendarFocus';

/**
 * Where focus goes after a change to the calendar that mustn't move it away
 * from what the user is looking at: back to what the change was about if its
 * day is on screen, or else to the calendar's selected day, where it is.
 */
export const goBackIfOnScreen = (
	view: Pick<CalendarFocusView, 'isDayOnScreen' | 'focusSelectedDay'>,
	// The ISO date of the change's day.
	date: string,
	goBack: () => void,
): void => {
	if (view.isDayOnScreen(date)) {
		goBack();
	} else {
		view.focusSelectedDay();
	}
};
