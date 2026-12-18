'use client';

import type { ReactElement } from 'react';

import { Box, Flex, Stack } from '@mantine/core';

import type { DateTime } from 'luxon';

import { ListDayHeading } from '#calendar/_components/ListDayHeading/ListDayHeading';
import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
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
	const isToday = date.hasSame(today, 'day');

	return (
		<Flex className={styles.row} py={14}>
			<ListDayGutter
				heading={
					<ListDayHeading date={date} isToday={isToday}>
						<ListDayDate date={date} isToday={isToday} />
					</ListDayHeading>
				}
				addMealButton={
					<AddMealGutterButton date={date} className={styles.addButton} />
				}
			/>
			<Box className={styles.meals} flex={1} miw={0} mih={40} pl={14}>
				<Stack gap="xs">
					{meals.length > 0 ? (
						meals.map((meal) => (
							<ListMealCard key={meal.id} meal={meal} plannerId={plannerId} />
						))
					) : (
						<AddMealRow date={date} />
					)}
				</Stack>
			</Box>
		</Flex>
	);
}
