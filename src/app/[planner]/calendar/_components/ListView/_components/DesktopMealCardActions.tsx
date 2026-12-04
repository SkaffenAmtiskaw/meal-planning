'use client';

import type { ReactElement } from 'react';

import { Button, Group } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { BusyButton } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

import { MealCardMoreMenu } from './MealCardMoreMenu/MealCardMoreMenu';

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
	// Move to… takes the meal off this card, so its button isn't given the ref and focus goes to the card.
	const { returnFocus } = useMealFocusReturn(meal.id);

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
			<MealCardMoreMenu meal={meal} plannerId={plannerId} />
		</Group>
	);
}
