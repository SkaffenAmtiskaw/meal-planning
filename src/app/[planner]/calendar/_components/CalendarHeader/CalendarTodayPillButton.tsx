'use client';

import type { ReactElement } from 'react';

import { useGoToDate } from '#calendar/_components/_hooks/useGoToDate/useGoToDate';
import { PillButton, type PillButtonProps } from '@/_components/PillButton';
import { useToday } from '@/_hooks';

export function CalendarTodayPillButton(props: PillButtonProps): ReactElement {
	const { today } = useToday();
	const goToDate = useGoToDate();

	return (
		<PillButton
			variant="outline"
			size="md"
			onClick={() => today && goToDate(today)}
			{...props}
		>
			Today
		</PillButton>
	);
}
