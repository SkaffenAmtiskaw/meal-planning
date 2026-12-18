import type { ReactElement, ReactNode } from 'react';

import { Box, Flex, rem } from '@mantine/core';

import { GUTTER_BUTTON_SIZE } from './_constants';
import { DAY_NUMBER_CENTER } from './ListDayDate';
import styles from './ListDayGutter.module.css';

const BUTTON_SIZE = rem(GUTTER_BUTTON_SIZE);

interface ListDayGutterProps {
	/** The day's label. */
	heading: ReactNode;
	/** Shown beside the day number, such as the add-meal button. */
	addMealButton?: ReactNode;
}

/**
 * Lays out a desktop list day's label with its add-meal button level with the
 * day number. The button's column keeps its width on a day without the button,
 * so every day's date sits in the same place.
 */
export function ListDayGutter({
	heading,
	addMealButton,
}: ListDayGutterProps): ReactElement {
	return (
		<Box className={styles.gutter} pos="sticky" top={8} flex="none" pr={12}>
			<Flex align="flex-start" gap={4}>
				{heading}
				<Flex
					flex="none"
					w={BUTTON_SIZE}
					mt={`calc(${DAY_NUMBER_CENTER} - ${BUTTON_SIZE} / 2)`}
				>
					{addMealButton}
				</Flex>
			</Flex>
		</Box>
	);
}
