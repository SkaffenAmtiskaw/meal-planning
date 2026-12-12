import type { DateTime } from 'luxon';

// What the calendar list on screen can do to bring a day to its top.
export type ScrollToDayList = {
	/**
	 * Whether the day is near enough to the list's top to smooth-scroll to:
	 * the list can scroll it to its top, and it's among the days the list
	 * would draw if it opened on its top day.
	 */
	isNear: (day: DateTime) => boolean;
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
