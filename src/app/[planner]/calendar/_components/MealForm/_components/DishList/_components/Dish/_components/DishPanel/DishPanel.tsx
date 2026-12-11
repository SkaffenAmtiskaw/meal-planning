import type { ReactNode } from 'react';

import { Box } from '@mantine/core';

import classes from './DishPanel.module.css';

type Props = {
	children: ReactNode;
};

/**
 * A dish's expand panel, laying out the sections it's given side by side when
 * the dish's row is on one line and stacked when it's on two, as on a phone or
 * in a narrow desktop window. The dish's box decides, because the Dishes column
 * narrows with the window while the window can still be desktop-wide.
 */
export const DishPanel = ({ children }: Props) => (
	<Box mt="xs" pt="sm" className={classes.root}>
		{children}
	</Box>
);
