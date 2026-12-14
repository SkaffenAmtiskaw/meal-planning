import type { DateTime } from 'luxon';

// The calendar list on screen, which decides how a day is brought to its top.
export type ScrollToDayList = {
	scrollToDay: (day: DateTime) => void;
};

export type ScrollToDayValue = {
	// Brings the day to the top of the list on screen, if there is one.
	scrollToDay: (day: DateTime) => void;
	// Registers the list on screen, and returns the function that removes it.
	register: (list: ScrollToDayList) => () => void;
};
