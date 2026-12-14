'use client';

import type { DateTime } from 'luxon';

import { useRegisterScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';

// What a request to bring a day to the top needs from the list.
interface DayFollowingList {
	/**
	 * Whether the day is near enough to the list's top to smooth-scroll to:
	 * the list can scroll it to its top, and it's among the days the list
	 * would draw if it opened on its top day.
	 */
	isNear: (day: DateTime) => boolean;
	// Scrolls a day the list draws to its top.
	scrollTo: (day: DateTime, behavior: ScrollBehavior) => void;
	// Takes the list to the day, with the day at its top.
	jumpTo: (day: DateTime) => void;
}

/**
 * A calendar list's answer to a request to bring a day to its top. A day near
 * the top is smooth-scrolled to. Any other day takes the list there at once,
 * even one the list draws, since a long smooth scroll draws every day on the
 * way.
 */
export function useFollowScrollToDay(list: DayFollowingList): void {
	useRegisterScrollToDay({
		scrollToDay: (day) => {
			if (list.isNear(day)) {
				list.scrollTo(day, 'smooth');
			} else {
				list.jumpTo(day);
			}
		},
	});
}
