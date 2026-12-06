import type { DateTime } from 'luxon';

// What the calendar list on screen can do to bring a day to its top.
export type ScrollToDayList = {
	// Whether the list draws the day and has room below it to scroll it to its top.
	canScrollTo: (day: DateTime) => boolean;
	// Scrolls a day the list draws to its top.
	scrollTo: (day: DateTime, behavior: ScrollBehavior) => void;
	// Draws the days around the day instead, then runs onArrive once they're drawn.
	restartAround: (day: DateTime, onArrive: () => void) => void;
};

export type ScrollToDayValue = {
	// Brings the day to the top of the list on screen, if there is one.
	scrollToDay: (day: DateTime) => void;
	// Registers the list on screen, and returns the function that removes it.
	register: (list: ScrollToDayList) => () => void;
};
