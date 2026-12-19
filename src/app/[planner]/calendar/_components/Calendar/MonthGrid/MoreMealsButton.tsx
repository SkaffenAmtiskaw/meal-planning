'use client';

import { Text, UnstyledButton } from '@mantine/core';

import type { DateTime } from 'luxon';

import { formatDate } from '@/_utils/formatDate';

import type { ItemKeyboardProps } from '../_hooks/types';
import { useOpenDayInList } from './_hooks/useOpenDayInList';

interface MoreMealsButtonProps extends ItemKeyboardProps {
	day: DateTime;
	// How many of the day's meals aren't drawn.
	count: number;
}

export function MoreMealsButton({
	day,
	count,
	...itemProps
}: MoreMealsButtonProps) {
	const openDayInList = useOpenDayInList();

	return (
		<UnstyledButton
			display="block"
			// Rounds the focus ring, which follows the button's corners.
			bdrs="sm"
			// "+2 more" alone wouldn't say more of what, or on which day.
			aria-label={`${count} more ${count === 1 ? 'meal' : 'meals'} on ${formatDate(day, 'monthDay')}`}
			onClick={() => openDayInList(day)}
			{...itemProps}
		>
			<Text span display="block" size="xs">
				+{count} more
			</Text>
		</UnstyledButton>
	);
}
