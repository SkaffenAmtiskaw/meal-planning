import type { ReactNode } from 'react';

import { Paper, ScrollArea, Stack } from '@mantine/core';

import classes from './MealFormLayoutMobile.module.css';

type Props = {
	alert: ReactNode;
	meal: ReactNode;
	dishes: ReactNode;
	// What sits after the dishes, at the end of the scroll.
	end?: ReactNode;
};

/** One scrolling column, so the meal fields scroll away as the dishes come into view. */
export const MealFormLayoutMobile = ({ alert, meal, dishes, end }: Props) => (
	<ScrollArea className={classes.fill} bg="chalk.0">
		<Stack gap="md" p="md">
			{alert}
			<Paper withBorder p="md">
				{meal}
			</Paper>
			{dishes}
			{end}
		</Stack>
	</ScrollArea>
);
