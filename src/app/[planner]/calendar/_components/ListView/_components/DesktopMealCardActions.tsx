'use client';

import type { ReactElement } from 'react';

import { ActionIcon, Button, Group } from '@mantine/core';
import { IconDots, IconPencil } from '@tabler/icons-react';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealCardMoreMenu } from '#calendar/_components/MealCardMoreMenu/MealCardMoreMenu';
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
	// Move to…'s button isn't given the ref, so a move that saves once another meal's modal is open can't pull focus to the button behind it.
	const focusReturn = useMealFocusReturn(meal.id);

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
				focusReturn={focusReturn}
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
			<MealCardMoreMenu
				meal={meal}
				plannerId={plannerId}
				renderTrigger={({ opened, onClick, ref, focusMarker }) => (
					<ActionIcon
						ref={ref}
						{...focusMarker}
						variant={opened ? 'light' : 'subtle'}
						size="input-xs"
						aria-label={`More actions for ${meal.name}`}
						onClick={onClick}
					>
						<IconDots size={16} />
					</ActionIcon>
				)}
			/>
		</Group>
	);
}
