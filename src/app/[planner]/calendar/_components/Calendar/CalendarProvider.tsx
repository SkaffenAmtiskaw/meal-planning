'use client';

import {
	type ReactNode,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { DateTime, type DurationLike } from 'luxon';

import { useToday } from '@/_hooks';

import { CalendarContext } from './CalendarContext';
import type { CalendarViewType } from './types';

// The list view has no previous and next arrows, so it has no step.
const NAVIGATION_STEPS: Record<
	Exclude<CalendarViewType, 'list'>,
	DurationLike
> = {
	month: { months: 1 },
	week: { days: 7 },
};

export interface CalendarProviderProps {
	children: ReactNode;
	initialDate?: DateTime;
	initialView?: CalendarViewType;
}

export function CalendarProvider({
	children,
	initialDate,
	initialView,
}: CalendarProviderProps) {
	const { today, possibleDays } = useToday();
	// While the viewer's day is unknown, start on the UTC day, the middle of the days it could be.
	const startDate = initialDate ?? today ?? possibleDays[1];
	const [selectedDate, setSelectedDate] = useState<DateTime>(startDate);
	const [viewType, setViewType] = useState<CalendarViewType>(
		initialView ?? 'month',
	);
	/**
	 * Once the viewer's day is known, move to it. No click can land before
	 * then, so this never undoes the viewer's own navigation. Set during
	 * render, so the calendar never paints the UTC day after today is known.
	 */
	const [waitingForToday, setWaitingForToday] = useState(
		!initialDate && today === null,
	);
	if (waitingForToday && today) {
		setWaitingForToday(false);
		setSelectedDate(today);
	}

	const goToPrevious = useCallback(() => {
		if (viewType === 'list') return;
		setSelectedDate(selectedDate.minus(NAVIGATION_STEPS[viewType]));
	}, [selectedDate, viewType]);

	const goToNext = useCallback(() => {
		if (viewType === 'list') return;
		setSelectedDate(selectedDate.plus(NAVIGATION_STEPS[viewType]));
	}, [selectedDate, viewType]);

	/**
	 * Read when a day is asked for, because the caller may have taken `showDay`
	 * before the user switched views. An effect writes the ref, because React
	 * doesn't allow writing one during render.
	 */
	const viewTypeRef = useRef(viewType);
	useLayoutEffect(() => {
		viewTypeRef.current = viewType;
	});

	const showDay = useCallback((date: string) => {
		/**
		 * A list goes to a day by scrolling, and corrects the selected day only
		 * when the day at its top changes, so selecting one here could leave the
		 * header on the wrong month.
		 */
		if (viewTypeRef.current === 'list') return;
		setSelectedDate((selected) =>
			DateTime.fromISO(date, { zone: selected.zone }),
		);
	}, []);

	const contextValue = useMemo(
		() => ({
			selectedDate,
			viewType,
			setSelectedDate,
			setViewType,
			goToPrevious,
			goToNext,
			showDay,
		}),
		[selectedDate, viewType, goToPrevious, goToNext, showDay],
	);

	return (
		<CalendarContext.Provider value={contextValue}>
			{children}
		</CalendarContext.Provider>
	);
}
