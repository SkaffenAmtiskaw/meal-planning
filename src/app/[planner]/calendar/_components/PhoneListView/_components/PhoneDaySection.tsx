'use client';

import type { ReactElement } from 'react';

import { Text } from '@mantine/core';

import type { DateTime } from 'luxon';

import { getMealNeighbours } from '#calendar/_components/_utils/getMealNeighbours';
import { ListDayHeading } from '#calendar/_components/ListDayHeading/ListDayHeading';
import { PhoneMealCard } from '#calendar/_components/PhoneMealCard/PhoneMealCard';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useTodayOrThrow } from '@/_hooks';

import { AddMealForDayButton } from './AddMealForDayButton';
import { PhoneDayFrame } from './PhoneDayFrame';
import { PhoneDayHeader } from './PhoneDayHeader';
import { PhoneDayLabel } from './PhoneDayLabel';

interface PhoneDaySectionProps {
	date: DateTime;
	plannerId: string;
}

// One day of the phone list: its header, then its meals.
export function PhoneDaySection({
	date,
	plannerId,
}: PhoneDaySectionProps): ReactElement {
	const today = useTodayOrThrow();
	const meals = useDayMeals(date);
	const isToday = date.hasSame(today, 'day');

	return (
		<PhoneDayFrame
			header={
				<PhoneDayHeader
					label={
						<ListDayHeading date={date} isToday={isToday}>
							<PhoneDayLabel date={date} isToday={isToday} />
						</ListDayHeading>
					}
					addMealButton={<AddMealForDayButton date={date} />}
				/>
			}
		>
			{meals.length > 0 ? (
				meals.map((meal) => (
					<PhoneMealCard
						key={meal.id}
						meal={meal}
						plannerId={plannerId}
						neighbours={getMealNeighbours(meals, meal.id)}
					/>
				))
			) : (
				<Text size="sm" c="var(--text-muted)">
					No meals planned
				</Text>
			)}
		</PhoneDayFrame>
	);
}
