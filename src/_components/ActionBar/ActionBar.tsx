import type { ReactElement, ReactNode } from 'react';

import { Group, type MantineColor } from '@mantine/core';

import classes from './ActionBar.module.css';

type Props = {
	// What sits at the bar's left and right ends.
	left?: ReactNode;
	right?: ReactNode;
	// The bar's background, such as "chalk.0".
	bg?: MantineColor;
};

/**
 * A bar of actions with a left place and a right place, such as a modal's
 * footer. It draws nothing while both places are empty, so a caller hides an
 * action by not passing it.
 */
export function ActionBar({ left, right, bg }: Props): ReactElement | null {
	if (!left && !right) {
		return null;
	}

	return (
		<Group
			className={classes.root}
			justify="space-between"
			wrap="nowrap"
			px="lg"
			py="sm"
			bg={bg}
		>
			<Group gap="xs">{left}</Group>
			<Group gap="xs">{right}</Group>
		</Group>
	);
}
