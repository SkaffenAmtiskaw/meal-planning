import type { ReactElement } from 'react';

import { Text } from '@mantine/core';

import type { DateTime } from 'luxon';

import { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import { formatDate } from '@/_utils/formatDate';

interface AgendaHeadingProps {
	date: DateTime;
	isToday: boolean;
}

/** The phone agenda's heading, which names the day on show. */
export function AgendaHeading({
	date,
	isToday,
}: AgendaHeadingProps): ReactElement {
	const dateLabel = formatDate(date, 'weekdayMonthDay');

	return (
		<Text
			component="h2"
			aria-live="polite"
			fw={700}
			// Only the day on show is marked, so focus sent to a meal deleted from it lands here, and a screen reader hears it by its date.
			{...{ [FOCUS_MARKERS.day]: date.toISODate() }}
			tabIndex={-1}
			className="mantine-focus-never"
		>
			{isToday ? `Today · ${dateLabel}` : dateLabel}
		</Text>
	);
}
