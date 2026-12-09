'use client';

import { type ReactElement, useMemo } from 'react';

import { Box, SimpleGrid, Skeleton, Text } from '@mantine/core';

import { useToday } from '@/_hooks';

import { MobileMonthGridDayCell } from './MobileMonthGridDayCell';
import type { MobileMonthGridMeal } from './types';

import { useCalendarContext } from '../CalendarContext';
import { useRovingGridFocus } from '../_hooks/useRovingGridFocus';
import { getMonthGridDates } from '../_utils/getMonthGridDates';
import { WEEKDAY_LABELS } from '../_utils/weekdays';

// The weekday letters' grid and the days' grid share it, so each letter stays over its column of days.
const CELL_GAP = 0;

interface MobileMonthGridProps {
	meals?: MobileMonthGridMeal[];
}

export function MobileMonthGrid({
	meals = [],
}: MobileMonthGridProps): ReactElement {
	const { selectedDate, setSelectedDate } = useCalendarContext();
	const days = useMemo(() => getMonthGridDates(selectedDate), [selectedDate]);
	const { today, isKnown } = useToday();
	// The selected day starts on today, so it's marked, and is the tab stop, only once today is known.
	const initialFocusIndex = useMemo(
		() =>
			today ? days.findIndex((day) => day.hasSame(selectedDate, 'day')) : null,
		[days, selectedDate, today],
	);
	// Focus sent from outside the phone month view lands below the grid, so the grid doesn't register for it.
	const { getDayProps } = useRovingGridFocus({ days, initialFocusIndex });

	const mealsByDate = useMemo(() => {
		const map = new Map<string, MobileMonthGridMeal[]>();

		for (const meal of meals) {
			const list = map.get(meal.date) ?? [];
			list.push(meal);
			map.set(meal.date, list);
		}

		return map;
	}, [meals]);

	return (
		<Box>
			<SimpleGrid cols={7} spacing={CELL_GAP}>
				{WEEKDAY_LABELS.map((label) => (
					<Text
						key={label}
						size="xs"
						fw={500}
						c="var(--text-muted)"
						ta="center"
						tt="uppercase"
					>
						{label.charAt(0)}
					</Text>
				))}
			</SimpleGrid>

			<Skeleton visible={!isKnown('month')}>
				<SimpleGrid cols={7} spacing={CELL_GAP} role="grid">
					{days.map((day, dayIndex) => {
						const isoDate = day.toISODate() as string;

						return (
							<MobileMonthGridDayCell
								key={isoDate}
								day={day}
								isToday={today !== null && day.hasSame(today, 'day')}
								isSelected={today !== null && day.hasSame(selectedDate, 'day')}
								isCurrentMonth={day.hasSame(selectedDate, 'month')}
								meals={mealsByDate.get(isoDate) ?? []}
								dayProps={getDayProps(dayIndex)}
								onSelect={() => setSelectedDate(day)}
							/>
						);
					})}
				</SimpleGrid>
			</Skeleton>
		</Box>
	);
}
