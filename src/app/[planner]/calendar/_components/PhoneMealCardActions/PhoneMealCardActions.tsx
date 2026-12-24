'use client';

import type { ReactElement, ReactNode } from 'react';

import { ActionIcon, Group } from '@mantine/core';
import { IconDots } from '@tabler/icons-react';

import { useEditMealButtonProps } from '#calendar/_components/_hooks/useEditMealButtonProps/useEditMealButtonProps';
import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealCardMoreMenu } from '#calendar/_components/MealCardMoreMenu/MealCardMoreMenu';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import { PillButton } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

interface PhoneMealCardActionsProps {
	meal: CalendarMeal;
	plannerId: string;
	// Items only this card offers in its ⋯ menu.
	menuItems?: ReactNode;
	/**
	 * Ignores taps on every button while the card saves a change of its own,
	 * so a second tap can't repeat it. The buttons stay focusable, as a busy
	 * button does, so a keyboard user keeps their place. They don't look
	 * disabled on their own, so the card shows it's busy.
	 */
	disabled?: boolean;
}

/**
 * A phone meal card's pill buttons. Every action sits inside the one
 * write-access check, so read-only members see no row, and an action added
 * later can't reach them by mistake.
 */
export function PhoneMealCardActions({
	meal,
	plannerId,
	menuItems,
	disabled = false,
}: PhoneMealCardActionsProps): ReactElement | null {
	const canWrite = useCanWrite();
	const editButtonProps = useEditMealButtonProps(meal);
	// Move to…'s button isn't given the ref, so a move that saves once another meal's modal is open can't pull focus to the button behind it.
	const focusReturn = useMealFocusReturn(meal.id);

	if (!canWrite) {
		return null;
	}

	return (
		<Group gap="xs" mt="sm" wrap="nowrap">
			<PillButton
				size="md"
				{...editButtonProps}
				aria-disabled={disabled || undefined}
				onClick={disabled ? undefined : editButtonProps.onClick}
			>
				Edit
			</PillButton>
			<MoveMealPicker
				meal={meal}
				plannerId={plannerId}
				focusReturn={focusReturn}
				// A pill can't show a spinner, since it isn't a Mantine Button, but it still ignores taps while the move saves, so a second move can't start.
				renderTrigger={({ onClick, busy }) => (
					<PillButton
						size="md"
						// Starts with the visible text, so voice control reaches it by "Move to".
						aria-label={`Move to…, ${meal.name}`}
						aria-disabled={busy || disabled || undefined}
						onClick={busy || disabled ? undefined : onClick}
					>
						Move to…
					</PillButton>
				)}
			/>
			<MealCardMoreMenu
				meal={meal}
				plannerId={plannerId}
				renderTrigger={({ onClick, ref, focusMarker }) => (
					<ActionIcon
						ref={ref}
						{...focusMarker}
						variant="default"
						size="var(--touch-target-size)"
						radius="xl"
						aria-label={`More actions for ${meal.name}`}
						aria-disabled={disabled || undefined}
						onClick={disabled ? undefined : onClick}
					>
						<IconDots size={18} />
					</ActionIcon>
				)}
			>
				{menuItems}
			</MealCardMoreMenu>
		</Group>
	);
}
