import type { ReactNode } from 'react';

import { Box, ScrollArea, Stack } from '@mantine/core';

import { SectionLabel } from '@/_components';

import classes from './MealFormLayoutDesktop.module.css';

type Props = {
	alert: ReactNode;
	meal: ReactNode;
	dishes: ReactNode;
	saved: ReactNode;
};

/**
 * Three columns once a dish row has room for one line beside the Meal column.
 * Short of that, the meal fields sit above the dishes and scroll with them, so
 * a dish row keeps the pane's full width.
 * Both share this markup, and its DOM order is the Tab order.
 */
export const MealFormLayoutDesktop = ({
	alert,
	meal,
	dishes,
	saved,
}: Props) => (
	<Box className={classes.panes}>
		<ScrollArea
			className={classes.main}
			classNames={{ content: classes.mainContent }}
		>
			<Box className={classes.regions}>
				<Box className={classes.alert}>{alert}</Box>
				<Stack className={classes.meal} bg="chalk.0" gap="sm" p="lg">
					<SectionLabel>Meal</SectionLabel>
					{meal}
				</Stack>
				<ScrollArea className={classes.dishes}>
					<Box p="lg">{dishes}</Box>
				</ScrollArea>
			</Box>
		</ScrollArea>
		<Stack className={classes.saved} bg="chalk.0" p="lg">
			{saved}
		</Stack>
	</Box>
);
