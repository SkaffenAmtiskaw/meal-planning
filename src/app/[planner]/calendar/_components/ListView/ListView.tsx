'use client';

import { type ReactElement, useCallback } from 'react';

import type { DateTime } from 'luxon';

import { useToday } from '@/_hooks';

import styles from './ListView.module.css';

import { ScrollingDayList } from '../ScrollingDayList/ScrollingDayList';
import { DayRow } from './_components/DayRow';

interface ListViewProps {
	plannerId: string;
}

/**
 * The list opens on the selected day, which starts on today, and marks
 * today, so it waits for the viewer's day. It never shows at first paint,
 * since the calendar opens on month view.
 */
export function ListView({ plannerId }: ListViewProps): ReactElement | null {
	const { isKnown } = useToday();
	const renderDay = useCallback(
		(date: DateTime) => <DayRow date={date} plannerId={plannerId} />,
		[plannerId],
	);
	if (!isKnown('day')) return null;

	return (
		<ScrollingDayList
			listClassName={styles.innerColumn}
			renderDay={renderDay}
		/>
	);
}
