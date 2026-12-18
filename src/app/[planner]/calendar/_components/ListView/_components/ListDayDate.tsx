import type { ReactElement, ReactNode } from 'react';

import { Flex, rem, Text } from '@mantine/core';

import type { DateTime } from 'luxon';

import { NumberMark } from '@/_components';
import { formatDate } from '@/_utils/formatDate';

const LINE_GAP = rem(2);
const SMALL_LABEL_SIZE = 'xs';
const NUMBER_SIZE = 'xl';

/**
 * How far the middle of the day number is below the label's top, so a control
 * beside the label can line up with the number. It adds the weekday's line
 * height, the gap under it and half the number's circle.
 */
export const DAY_NUMBER_CENTER = `(var(--mantine-font-size-${SMALL_LABEL_SIZE}) * var(--mantine-line-height-${SMALL_LABEL_SIZE}) + ${LINE_GAP} + var(--mantine-font-size-${NUMBER_SIZE}) * var(--number-mark-scale) / 2)`;

interface ListDayDateProps {
	date: DateTime;
	isToday: boolean;
}

function SmallLabel({ children }: { children: ReactNode }): ReactElement {
	return (
		<Text
			span
			size={SMALL_LABEL_SIZE}
			fw={700}
			c="var(--text-muted)"
			tt="uppercase"
		>
			{children}
		</Text>
	);
}

/**
 * A desktop list day's label: the weekday, the day number, ringed today, and
 * the month on the 1st. Every element is a span, because a heading can hold
 * only inline elements.
 */
export function ListDayDate({ date, isToday }: ListDayDateProps): ReactElement {
	return (
		<Flex component="span" direction="column" align="flex-end" gap={LINE_GAP}>
			<SmallLabel>{formatDate(date, 'shortWeekday')}</SmallLabel>
			<NumberMark size={NUMBER_SIZE} ring={isToday}>
				{date.day}
			</NumberMark>
			{date.day === 1 && (
				<SmallLabel>{formatDate(date, 'shortMonth')}</SmallLabel>
			)}
		</Flex>
	);
}
