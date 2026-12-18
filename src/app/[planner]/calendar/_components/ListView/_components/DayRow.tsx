'use client';

import type { ReactElement } from 'react';

import { Box, Flex, Stack } from '@mantine/core';

import type { DateTime } from 'luxon';

import { ListDayHeading } from '#calendar/_components/ListDayHeading/ListDayHeading';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useCalendarModal } from '#calendar/_hooks/useCalendarModal';
import { useTodayOrThrow } from '@/_hooks';

import { AddMealGutterButton } from './AddMealGutterButton';
import { AddMealRow } from './AddMealRow';
import { ListDayDate } from './ListDayDate';
import { ListDayGutter } from './ListDayGutter';
import { ListMealCard } from './ListMealCard';
import styles from './DayRow.module.css';

interface DayRowProps {
	date: DateTime;
	plannerId: string;
}

export function DayRow({ date, plannerId }: DayRowProps): ReactElement {
	const today = useTodayOrThrow();
	const meals = useDayMeals(date);
	const { open } = useCalendarModal();
	const isToday = date.hasSame(today, 'day');

	const handleAddMeal = (): void => {
		open('add_meal', { initialDate: date.toISODate() ?? undefined });
	};

	return (
		<Flex
			className={styles.row}
			py={14}
			// AddMealGutterButton's stylesheet shows the button while this row is hovered or focused.
			data-day-row
		>
			<ListDayGutter
				heading={
					<ListDayHeading date={date} isToday={isToday}>
						<ListDayDate date={date} isToday={isToday} />
					</ListDayHeading>
				}
				addMealButton={<AddMealGutterButton onClick={handleAddMeal} />}
			/>
			<Box className={styles.meals} flex={1} miw={0} mih={40} pl={14}>
				<Stack gap="xs">
					{meals.length > 0 ? (
						meals.map((meal) => (
							<ListMealCard key={meal.id} meal={meal} plannerId={plannerId} />
						))
					) : (
						<AddMealRow onClick={handleAddMeal} />
					)}
				</Stack>
			</Box>
		</Flex>
	);
}
