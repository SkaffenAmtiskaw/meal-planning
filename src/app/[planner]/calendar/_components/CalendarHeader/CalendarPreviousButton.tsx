'use client';

import type { ReactElement } from 'react';

import { ActionIcon, type ActionIconProps } from '@mantine/core';
import { IconChevronLeft } from '@tabler/icons-react';

import { useCalendarContext } from '#calendar/_components/Calendar';

export function CalendarPreviousButton(props: ActionIconProps): ReactElement {
	const { goToPrevious } = useCalendarContext();

	return (
		<ActionIcon
			variant="subtle"
			aria-label="Previous"
			onClick={goToPrevious}
			{...props}
		>
			<IconChevronLeft />
		</ActionIcon>
	);
}
