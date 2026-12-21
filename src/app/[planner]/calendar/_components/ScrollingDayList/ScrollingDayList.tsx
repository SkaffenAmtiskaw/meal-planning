'use client';

import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';

import { Box } from '@mantine/core';

import type { DateTime } from 'luxon';

import { useCalendarContext } from '#calendar/_components/Calendar';
import { useHoldTopItem, useScrollToItem } from '@/_hooks';

import styles from './ScrollingDayList.module.css';

import { ListEdgeSentinel } from './_components/ListEdgeSentinel/ListEdgeSentinel';
import { ScrollingDayListItem } from './_components/ScrollingDayListItem/ScrollingDayListItem';
import { useFollowScrollToDay } from './_hooks/useFollowScrollToDay/useFollowScrollToDay';
import { useListFocusTargets } from './_hooks/useListFocusTargets/useListFocusTargets';
import { getListWindow } from './_hooks/useListRange/getListWindow';
import { isInListWindow } from './_hooks/useListRange/isInListWindow';
import { useListRange } from './_hooks/useListRange/useListRange';
import { useOpenOnDay } from './_hooks/useOpenOnDay/useOpenOnDay';
import { useTopDaySelection } from './_hooks/useTopDaySelection/useTopDaySelection';

// The gap, in px, left above the day at the top of the list.
const TOP_GAP = 12;

/**
 * Days drawn below the last day of the window around the top day, so that
 * day can scroll to the top. Three weeks covers a screen of days on a short
 * window; on a tall one, scrolling already draws a screen past the bottom.
 */
const ROOM_BELOW_WINDOW_DAYS = 21;

interface ScrollingDayListProps {
	// The layout of the list that holds the days.
	listClassName?: string;
	/**
	 * Draws one day's content. The list draws the item around it, and measures
	 * that item to scroll to the day. Keep it the same function while what it
	 * draws stays the same, since each drawn day draws again when it changes.
	 */
	renderDay: (date: DateTime) => ReactNode;
}

/**
 * A calendar list's days in a scroll region. It opens with the selected day
 * at the top, drawing the days around it, and draws earlier or later days as
 * scrolling nears either end, keeping the days on screen still as days are
 * drawn above them. As it scrolls, the day at the top becomes the selected day.
 * Each list draws its own day through `renderDay`. While it shows, code
 * outside the list can bring a day to its top, restarting the days around one
 * far from its top, and send focus to a meal or a day, taking the list to a
 * day it doesn't draw. Only draw it once the viewer's day is known.
 */
export function ScrollingDayList({
	listClassName,
	renderDay,
}: ScrollingDayListProps): ReactElement {
	const { selectedDate } = useCalendarContext();
	const regionRef = useRef<HTMLDivElement>(null);
	const { days, isDrawn, extendStart, extendEnd, extendEndTo, restartAround } =
		useListRange(selectedDate);
	const { itemRef, scrollTo, canScrollTo, items } = useScrollToItem<string>(
		regionRef,
		{ offset: TOP_GAP },
	);
	const holdTopItem = useHoldTopItem(regionRef, items, { offset: TOP_GAP });
	const scrollToDay = (day: DateTime, behavior: ScrollBehavior) => {
		scrollTo(day.toISODate() as string, behavior);
	};
	const canScrollToDay = (day: DateTime) =>
		canScrollTo(day.toISODate() as string);
	useOpenOnDay(scrollToDay, selectedDate);
	const { topDay, recheckTopDay } = useTopDaySelection(
		regionRef,
		items,
		TOP_GAP,
	);
	/**
	 * Going to a day smooth-scrolls only to a day in the window around the top
	 * day that the list can scroll to its top. Drawing the whole window, with
	 * room below its last day, makes that every later day in it, however far
	 * scrolling has drawn so far.
	 */
	useEffect(() => {
		extendEndTo(
			getListWindow(topDay).end.plus({ days: ROOM_BELOW_WINDOW_DAYS }),
		);
	}, [topDay, extendEndTo]);
	/**
	 * A restart can land on the scroll position the list already had, which
	 * fires no scroll, so the day at the top is found again once it arrives.
	 */
	const jumpTo = (day: DateTime, onArrive?: () => void) => {
		restartAround(day, () => {
			scrollToDay(day, 'instant');
			onArrive?.();
			recheckTopDay();
		});
	};
	useFollowScrollToDay({
		isNear: (day) => canScrollToDay(day) && isInListWindow(day, topDay),
		scrollTo: scrollToDay,
		jumpTo,
	});
	useListFocusTargets(
		regionRef,
		{
			items,
			topGap: TOP_GAP,
			isDrawn,
			canScrollTo: canScrollToDay,
			scrollTo: scrollToDay,
			jumpTo,
		},
		selectedDate,
	);

	return (
		<Box ref={regionRef} flex={1} mih={0} className={styles.scrollRegion}>
			{/**
			 * The day at the top is noted before the batch is added, since once its
			 * days are drawn the content has already moved.
			 */}
			<ListEdgeSentinel
				key={days[0]?.toISODate()}
				rootRef={regionRef}
				onReach={() => extendStart(holdTopItem())}
			/>
			<ul className={listClassName}>
				{days.map((day) => {
					const isoDate = day.toISODate() as string;
					return (
						<ScrollingDayListItem
							key={isoDate}
							day={day}
							itemRef={itemRef(isoDate)}
							renderDay={renderDay}
						/>
					);
				})}
			</ul>
			{/**
			 * Both markers sit beside the list, since a list item would count as a
			 * day. Each is keyed by its end's day, so each batch gets a marker that
			 * reports at once if it's already within reach.
			 */}
			<ListEdgeSentinel
				key={days.at(-1)?.toISODate()}
				rootRef={regionRef}
				onReach={extendEnd}
			/>
		</Box>
	);
}
