import type { ReactNode } from 'react';

import { Box } from '@mantine/core';

import classes from './DishPanel.module.css';

type Props = {
	children: ReactNode;
};

/**
 * A dish's expand panel, laying out the sections it's given side by side when
 * the dish has room for both and stacked when it doesn't, as on a phone or in a
 * narrow desktop window.
 */
export const DishPanel = ({ children }: Props) => (
	<Box mt="xs" pt="sm" className={classes.root}>
		{children}
	</Box>
);
