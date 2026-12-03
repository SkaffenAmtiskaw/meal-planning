'use client';

import type { ReactElement } from 'react';

import { Button, Group } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { useCanWrite } from '@/app/[planner]/_components';

interface DesktopMealCardActionsProps {
	meal: CalendarMeal;
}

/**
 * A desktop list card's actions. Every action sits inside the one
 * write-access check, so read-only members see no row, and an action added
 * later can't reach them by mistake.
 */
export function DesktopMealCardActions({
	meal,
}: DesktopMealCardActionsProps): ReactElement | null {
	const canWrite = useCanWrite();
	const editButtonProps = useEditMealButtonProps(meal);

	if (!canWrite) {
		return null;
	}

	return (
		<Group gap={2} wrap="nowrap">
			<Button
				variant="subtle"
				size="xs"
				leftSection={<IconPencil size={14} />}
				{...editButtonProps}
			>
				Edit
			</Button>
		</Group>
	);
}
