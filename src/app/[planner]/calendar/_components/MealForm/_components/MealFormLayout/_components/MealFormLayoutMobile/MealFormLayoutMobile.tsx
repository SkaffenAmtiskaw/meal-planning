import type { ReactNode } from 'react';

import { Box, Paper, ScrollArea, Stack } from '@mantine/core';

import classes from './MealFormLayoutMobile.module.css';

type Props = {
	alert: ReactNode;
	meal: ReactNode;
	dishes: ReactNode;
};

/** One scrolling column, so the meal fields scroll away as the dishes come into view. */
export const MealFormLayoutMobile = ({ alert, meal, dishes }: Props) => (
	<ScrollArea className={classes.fill} bg="chalk.0">
		<Stack gap="md" p="md">
			{alert}
			<Paper withBorder p="md" data-testid="meal-column">
				{meal}
			</Paper>
			<Box data-testid="dishes-column">{dishes}</Box>
		</Stack>
	</ScrollArea>
);
