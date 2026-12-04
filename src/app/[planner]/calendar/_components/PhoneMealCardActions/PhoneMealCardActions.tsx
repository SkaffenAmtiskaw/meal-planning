'use client';

import type { ReactElement } from 'react';

import { Group } from '@mantine/core';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import { useMealCardFocusReturn } from '#calendar/_components/_hooks/useMealCardFocusReturn/useMealCardFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { PillButton } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

import { PhoneMealMoreButton } from './_components/PhoneMealMoreButton/PhoneMealMoreButton';

interface PhoneMealCardActionsProps {
	meal: CalendarMeal;
	plannerId: string;
}

/**
 * A phone meal card's pill buttons. Every action sits inside the one
 * write-access check, so read-only members see no row, and an action added
 * later can't reach them by mistake.
 */
export function PhoneMealCardActions({
	meal,
	plannerId,
}: PhoneMealCardActionsProps): ReactElement | null {
	const canWrite = useCanWrite();
	const editButtonProps = useEditMealButtonProps(meal);
	const { returnFocus } = useMealCardFocusReturn(meal.id);

	if (!canWrite) {
		return null;
	}

	return (
		<Group gap="xs" mt="sm" wrap="nowrap">
			<PillButton size="md" {...editButtonProps}>
				Edit
			</PillButton>
			<MoveMealPicker
				meal={meal}
				plannerId={plannerId}
				returnFocus={returnFocus}
				// A pill can't show a spinner, since it isn't a Mantine Button, but it still ignores taps while the move saves, so a second move can't start.
				renderTrigger={({ onClick, busy }) => (
					<PillButton
						size="md"
						// Starts with the visible text, so voice control reaches it by "Move to".
						aria-label={`Move to…, ${meal.name}`}
						aria-disabled={busy || undefined}
						onClick={busy ? undefined : onClick}
					>
						Move to…
					</PillButton>
				)}
			/>
			<PhoneMealMoreButton meal={meal} />
		</Group>
	);
}
