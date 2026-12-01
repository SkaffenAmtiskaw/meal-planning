import { Box, Group, Text } from '@mantine/core';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { ModalShellHeader } from '@/_components';
import { TAG_COLORS } from '@/_theme/colors';

import classes from './MealModalHeader.module.css';

type Props = {
	meal: CalendarMeal;
	onClose: () => void;
};

export function MealModalHeader({ meal, onClose }: Props) {
	return (
		<ModalShellHeader
			above={
				<Group gap={8} mb={4}>
					<Box
						className={classes.colorSquare}
						bg={TAG_COLORS[meal.color].border}
						aria-hidden
					/>
					<MealDate date={meal.date} />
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
			className={classes.header}
		/>
	);
}
