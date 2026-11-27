'use client';

import type { ReactElement } from 'react';

import { Text } from '@mantine/core';

import { useTodayOrThrow } from '@/_hooks';
import { formatLongDate } from '@/_utils/formatDate';

type Props = {
	// An ISO date, or '' while the meal has no date.
	date: string;
};

/**
 * With no date it's an empty line that keeps its height, so the header doesn't
 * jump when a date is picked. It can read today without a skeleton because a
 * modal opens only on a click, once the viewer's day is known.
 */
export function MealDateSubtitle({ date }: Props): ReactElement {
	const today = useTodayOrThrow();

	return (
		<Text size="sm" c="var(--text-muted)" data-testid="modal-subtitle">
			{date === '' ? ' ' : formatLongDate(date, today)}
		</Text>
	);
}
