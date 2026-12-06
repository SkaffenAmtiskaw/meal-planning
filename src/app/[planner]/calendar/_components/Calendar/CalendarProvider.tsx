'use client';

import { type ReactNode, useCallback, useMemo, useState } from 'react';

import type { DateTime, DurationLike } from 'luxon';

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

	const contextValue = useMemo(
		() => ({
			selectedDate,
			viewType,
			setSelectedDate,
			setViewType,
			goToPrevious,
			goToNext,
		}),
		[selectedDate, viewType, goToPrevious, goToNext],
	);

	return (
		<CalendarContext.Provider value={contextValue}>
			{children}
		</CalendarContext.Provider>
	);
}
