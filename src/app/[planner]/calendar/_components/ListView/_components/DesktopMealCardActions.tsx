'use client';

import type { ReactElement } from 'react';

import { Button, Group } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import { useMealCardFocusReturn } from '#calendar/_components/_hooks/useMealCardFocusReturn/useMealCardFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { BusyButton } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

interface DesktopMealCardActionsProps {
	meal: CalendarMeal;
	plannerId: string;
}

/**
 * A desktop list card's actions. Every action sits inside the one
 * write-access check, so read-only members see no row, and an action added
 * later can't reach them by mistake.
 */
export function DesktopMealCardActions({
	meal,
	plannerId,
}: DesktopMealCardActionsProps): ReactElement | null {
	const canWrite = useCanWrite();
	const editButtonProps = useEditMealButtonProps(meal);
	const { returnFocus } = useMealCardFocusReturn(meal.id);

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
			<MoveMealPicker
				meal={meal}
				plannerId={plannerId}
				returnFocus={returnFocus}
				renderTrigger={({ opened, onClick, busy }) => (
					<BusyButton
						variant={opened ? 'light' : 'subtle'}
						size="xs"
						busy={busy}
						// Starts with the visible text, so voice control reaches it by "Move to".
						aria-label={`Move to…, ${meal.name}`}
						onClick={onClick}
					>
						Move to…
					</BusyButton>
				)}
			/>
		</Group>
	);
}
