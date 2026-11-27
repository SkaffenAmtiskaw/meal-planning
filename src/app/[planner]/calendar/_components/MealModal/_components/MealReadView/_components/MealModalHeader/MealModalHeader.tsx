'use client';

import { Box, Group, Text } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { ModalShellHeader } from '@/_components';
import { useTodayOrThrow } from '@/_hooks';
import { formatLongDate } from '@/_utils/formatDate';

import classes from './MealModalHeader.module.css';

type Props = {
	meal: CalendarMeal;
	onClose: () => void;
};

export function MealModalHeader({ meal, onClose }: Props) {
	const today = useTodayOrThrow();

	return (
		<ModalShellHeader
			above={
				<Group gap={8} mb={4}>
					<Box
						className={classes.colorSquare}
						bg={meal.borderColor}
						aria-hidden
					/>
					<Text size="sm" c="var(--text-muted)">
						{formatLongDate(meal.date, today)}
					</Text>
				</Group>
			}
			title={meal.name}
			below={
				meal.description && (
					<Text size="sm" c="var(--text-muted)">
						{meal.description}
					</Text>
				)
			}
			onClose={onClose}
		/>
	);
}
