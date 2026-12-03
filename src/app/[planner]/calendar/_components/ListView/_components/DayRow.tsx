'use client';

import type { ReactElement, Ref } from 'react';

import { Box, Flex, Stack } from '@mantine/core';

import type { DateTime } from 'luxon';

import { useDayMeals } from '#calendar/_hooks/useCalendarMeals';
import { useCalendarModal } from '#calendar/_hooks/useCalendarModal';

import { AddMealGutterButton } from './AddMealGutterButton';
import { AddMealRow } from './AddMealRow';
import { ListDayGutter } from './ListDayGutter';
import { ListMealCard } from './ListMealCard';
import styles from './DayRow.module.css';

interface DayRowProps {
	ref?: Ref<HTMLDivElement>;
	date: DateTime;
	today: DateTime;
	plannerId: string;
}

export function DayRow({
	ref,
	date,
	today,
	plannerId,
}: DayRowProps): ReactElement {
	const meals = useDayMeals(date);
	const { open } = useCalendarModal();
	const isToday = date.hasSame(today, 'day');

	const handleAddMeal = (): void => {
		open('add_meal', { initialDate: date.toISODate() ?? undefined });
	};

	return (
		<Flex
			ref={ref}
			className={styles.row}
			py={14}
			// AddMealGutterButton's stylesheet shows the button while this row is hovered or focused.
			data-day-row
		>
			<ListDayGutter
				date={date}
				isToday={isToday}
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
