import type { ReactElement, ReactNode } from 'react';

import { Text } from '@mantine/core';

import type { DateTime } from 'luxon';

import { FOCUS_MARKERS } from '#calendar/_components/_utils/focusMarkers';
import { formatDate } from '@/_utils/formatDate';

interface ListDayHeadingProps {
	date: DateTime;
	isToday: boolean;
	/** The day's visible label, made only of inline elements, as a heading requires. */
	children: ReactNode;
}

/**
 * A list day's heading, so screen reader users can jump from day to day. It's
 * read with the full date, because the label inside is too short to make sense
 * aloud, such as "SAT 19 DEC". That name replaces everything inside the
 * heading, so a "current date" mark on the label would never be heard. The
 * heading adds no look of its own.
 */
export function ListDayHeading({
	date,
	isToday,
	children,
}: ListDayHeadingProps): ReactElement {
	return (
		<Text
			component="h2"
			inherit
			aria-label={formatDate(date, 'weekdayMonthDay')}
			aria-current={isToday ? 'date' : undefined}
			// Focus sent to the day, such as after its last meal is deleted, lands here.
			{...{ [FOCUS_MARKERS.day]: date.toISODate() }}
			tabIndex={-1}
			className="mantine-focus-never"
		>
			{children}
		</Text>
	);
}
