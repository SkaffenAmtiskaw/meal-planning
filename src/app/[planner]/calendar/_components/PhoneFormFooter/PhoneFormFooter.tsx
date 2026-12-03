import type { ReactNode } from 'react';

import { Stack } from '@mantine/core';

import classes from './PhoneFormFooter.module.css';

/**
 * The bar pinned under a meal form on a phone: its contents stacked and
 * centered, above a line. Each form's phone footer draws its own contents
 * inside it, such as a full-width submit button.
 */
export const PhoneFormFooter = ({ children }: { children: ReactNode }) => (
	<Stack className={classes.root} gap="xs" align="center" p="md">
		{children}
	</Stack>
);
