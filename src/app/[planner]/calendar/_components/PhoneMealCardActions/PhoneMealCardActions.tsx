'use client';

import type { ReactElement } from 'react';

import { Group } from '@mantine/core';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { PillButton } from '@/_components/PillButton';
import { useCanWrite } from '@/app/[planner]/_components';

import { PhoneMealMoreButton } from './_components/PhoneMealMoreButton/PhoneMealMoreButton';

interface PhoneMealCardActionsProps {
	meal: CalendarMeal;
}

/**
 * A phone meal card's pill buttons. Every action sits inside the one
 * write-access check, so read-only members see no row, and an action added
 * later can't reach them by mistake.
 */
export function PhoneMealCardActions({
	meal,
}: PhoneMealCardActionsProps): ReactElement | null {
	const canWrite = useCanWrite();
	const editButtonProps = useEditMealButtonProps(meal);

	if (!canWrite) {
		return null;
	}

	return (
		<Group gap="xs" mt="sm" wrap="nowrap">
			<PillButton size="md" {...editButtonProps}>
				Edit
			</PillButton>
			<PhoneMealMoreButton meal={meal} />
		</Group>
	);
}
