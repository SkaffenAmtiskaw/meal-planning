'use client';

import {
	type ReactElement,
	type ReactNode,
	type RefCallback,
	useRef,
} from 'react';

import { Box } from '@mantine/core';

import type { DateTime } from 'luxon';

import { useListFocusTargets } from '#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets';
import { useRegisterScrollToDay } from '#calendar/_components/_hooks/useScrollToDay';
import { useCalendarContext } from '#calendar/_components/Calendar';
import { useScrollToItem, useTodayOrThrow } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import styles from './ScrollingDayList.module.css';

import { FOCUS_MARKERS } from '../_utils/focusMarkers';
import { useListRange } from './_hooks/useListRange/useListRange';
import { useOpenOnDay } from './_hooks/useOpenOnDay/useOpenOnDay';
import { useTopDaySelection } from './_hooks/useTopDaySelection/useTopDaySelection';

// The gap, in px, left above the day at the top of the list.
const TOP_GAP = 12;

interface ScrollingDay {
	// The ref the day's element takes, so the list can scroll to it.
	ref: RefCallback<HTMLElement>;
	date: DateTime;
	today: DateTime;
}

interface ScrollingDayListProps {
	// The layout of the list that holds the days.
	listClassName?: string;
	renderDay: (day: ScrollingDay) => ReactNode;
}

/**
 * A calendar list's days in a scroll region. It opens with the selected day
 * at the top, drawing the days around it, and as it scrolls the day at the
 * top becomes the selected day. Each list draws its own day through
 * `renderDay`. While it shows, code outside the list can bring a day to its
 * top, restarting the days around one it doesn't draw, and send focus to a
 * meal or a day in it. Only draw it once the viewer's day is known.
 */
export function ScrollingDayList({
	listClassName,
	renderDay,
}: ScrollingDayListProps): ReactElement {
	const today = useTodayOrThrow();
	const { selectedDate } = useCalendarContext();
	const regionRef = useRef<HTMLDivElement>(null);
	const { days, restartAround } = useListRange(selectedDate);
	const { itemRef, scrollTo, canScrollTo, items } = useScrollToItem<string>(
		regionRef,
		{ offset: TOP_GAP },
	);
	const scrollToDay = (day: DateTime, behavior: ScrollBehavior) => {
		scrollTo(day.toISODate() as string, behavior);
	};
	useOpenOnDay(scrollToDay, selectedDate);
	useTopDaySelection(regionRef, items, TOP_GAP);
	useRegisterScrollToDay({
		canScrollTo: (day) => canScrollTo(day.toISODate() as string),
		restartAround,
		scrollTo: scrollToDay,
	});
	useListFocusTargets(regionRef);

	return (
		<Box ref={regionRef} flex={1} mih={0} className={styles.scrollRegion}>
			<ul className={listClassName}>
				{days.map((date) => {
					const isoDate = date.toISODate() as string;
					return (
						// Focus lands on the day, named with its date, when the meal it was sent to has left the list.
						<li
							key={isoDate}
							{...{ [FOCUS_MARKERS.day]: isoDate }}
							aria-label={formatDate(date, 'weekdayMonthDay')}
							tabIndex={-1}
						>
							{renderDay({ ref: itemRef(isoDate), date, today })}
						</li>
					);
				})}
			</ul>
		</Box>
	);
}
