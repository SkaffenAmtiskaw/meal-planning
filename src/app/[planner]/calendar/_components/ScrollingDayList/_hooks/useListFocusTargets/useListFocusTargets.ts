'use client';

import type { RefObject } from 'react';

import { DateTime } from 'luxon';

import { useRegisterCalendarFocus } from '#calendar/_components/_hooks/useCalendarFocus';
import { focusMealOrDay } from '#calendar/_components/_utils/focusMealOrDay';
import { regionFocusLookups } from '#calendar/_components/_utils/regionFocusLookups';
import { useCalendarContext } from '#calendar/_components/Calendar';
import { isInView } from '@/_utils/isInView';

// What a focus request needs from the list.
interface FocusableList {
	// The drawn days' elements, by ISO date.
	items: RefObject<ReadonlyMap<string, HTMLElement>>;
	// The gap, in px, left above the day at the top.
	topGap: number;
	// Whether the list draws the day, anywhere between its first day and its last.
	isDrawn: (day: DateTime) => boolean;
	// Whether the list draws the day with enough below it to scroll it to the top.
	canScrollTo: (day: DateTime) => boolean;
	// Scrolls a day the list draws to its top.
	scrollTo: (day: DateTime, behavior: ScrollBehavior) => void;
	// Takes the list to the day, with the day at its top, then runs onArrive.
	jumpTo: (day: DateTime, onArrive: () => void) => void;
}

/**
 * A calendar list's answer to a focus request. A meal on a day the list draws
 * is focused where it is, however far from the top, since focus jumps to it
 * with no slow scroll and the days scrolled through stay drawn. A meal on a
 * day the list doesn't draw takes the list there, with the day at its top,
 * and the meal is focused once it arrives. A meal the list can't find leaves
 * focus on its day, else on the day it came from. A day asked for by itself is
 * always brought to the top, since the request is to read on from that day.
 * A day counts as on screen while any part of it shows, since the list draws
 * weeks of days out of sight. The selected day is focused where it is, so the
 * list stays put.
 */
export function useListFocusTargets(
	regionRef: RefObject<HTMLElement | null>,
	list: FocusableList,
): void {
	const { selectedDate } = useCalendarContext();
	const toDay = (date: string) =>
		DateTime.fromISO(date, { zone: selectedDate.zone });
	// For focus that mustn't move the list, such as on a day already at the top.
	const lookupsWithoutScroll = () =>
		regionFocusLookups(regionRef.current, { preventScroll: true });

	useRegisterCalendarFocus({
		focusMeal: (request) => {
			const day = toDay(request.date);
			if (list.isDrawn(day)) {
				focusMealOrDay(regionFocusLookups(regionRef.current), request);
				return;
			}
			list.jumpTo(day, () => {
				// The day stays at the top even when the meal sits low in a tall day.
				focusMealOrDay(lookupsWithoutScroll(), request);
			});
		},
		focusDay: (date) => {
			const day = toDay(date);
			const focusHeading = () => {
				lookupsWithoutScroll().focusDay(date);
			};
			if (list.canScrollTo(day)) {
				list.scrollTo(day, 'instant');
				focusHeading();
				return;
			}
			list.jumpTo(day, focusHeading);
		},
		isDayOnScreen: (date) => {
			const item = list.items.current.get(date);
			const region = regionRef.current;
			return Boolean(item && region && isInView(item, region, list.topGap));
		},
		focusSelectedDay: () => {
			lookupsWithoutScroll().focusDay(selectedDate.toISODate() as string);
		},
	});
}
