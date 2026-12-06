'use client';

import type { ReactElement } from 'react';

import { ActionIcon, type ActionIconProps } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';

import { useCalendarContext } from '#calendar/_components/Calendar';

export function CalendarNextButton(props: ActionIconProps): ReactElement {
	const { goToNext } = useCalendarContext();

	return (
		<ActionIcon
			variant="subtle"
			aria-label="Next"
			onClick={goToNext}
			{...props}
		>
			<IconChevronRight />
		</ActionIcon>
	);
}
