'use client';

import type { ReactNode } from 'react';

import { SimpleGrid } from '@mantine/core';

import classes from './DishPanel.module.css';

type Props = {
	children: ReactNode;
};

/**
 * A dish's expand panel, laying out the sections it's given side by side when
 * it has room for two and stacked when it doesn't, as on a phone or in a narrow
 * desktop window. The panel's own width decides, because the Dishes column
 * narrows with the window while the window can still be desktop-wide.
 */
export const DishPanel = ({ children }: Props) => (
	<SimpleGrid
		type="container"
		cols={{ base: 1, '28em': 2 }}
		className={classes.root}
	>
		{children}
	</SimpleGrid>
);
