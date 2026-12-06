'use client';

import type { ReactElement } from 'react';

import { Button, type ButtonProps } from '@mantine/core';

import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { useToday } from '@/_hooks';

export function CalendarTodayButton(props: ButtonProps): ReactElement {
	const { today } = useToday();
	const goToDate = useGoToDate();

	return (
		<Button
			variant="default"
			onClick={() => today && goToDate(today)}
			{...props}
		>
			Today
		</Button>
	);
}
