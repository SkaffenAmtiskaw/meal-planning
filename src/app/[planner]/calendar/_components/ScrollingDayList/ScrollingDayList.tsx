'use client';

import type { ReactElement, ReactNode, RefCallback } from 'react';

import { Box } from '@mantine/core';

import type { DateTime } from 'luxon';

import { useListFocusTargets } from '#calendar/_components/_hooks/useListFocusTargets/useListFocusTargets';
import { useTodayOrThrow } from '@/_hooks';
import { formatDate } from '@/_utils/formatDate';

import styles from './ScrollingDayList.module.css';

import { useListScroll } from '../../_hooks/useListScroll';
import { FOCUS_MARKERS } from '../_utils/focusMarkers';
import { getListDayRange } from '../_utils/getListDayRange';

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
 * A calendar list's days in a scroll region: the window of days around
 * today, scrolled as `useListScroll` describes. Each list draws its own day
 * through `renderDay`. While it shows, code outside the list can send focus
 * to a meal or a day in it. Only draw it once the viewer's day is known.
 */
export function ScrollingDayList({
	listClassName,
	renderDay,
}: ScrollingDayListProps): ReactElement {
	const today = useTodayOrThrow();
	const days = getListDayRange(today);
	const { regionRef, dayRef } = useListScroll(days);
	useListFocusTargets(regionRef);

	return (
		<Box ref={regionRef} flex={1} mih={0} className={styles.scrollRegion}>
			<ul className={listClassName}>
				{days.map((date) => (
					// Focus lands on the day, named with its date, when the meal it was sent to has left the list.
					<li
						key={date.toISODate()}
						{...{ [FOCUS_MARKERS.day]: date.toISODate() }}
						aria-label={formatDate(date, 'weekdayMonthDay')}
						tabIndex={-1}
					>
						{renderDay({ ref: dayRef(date), date, today })}
					</li>
				))}
			</ul>
		</Box>
	);
}
