'use client';

import type { ReactElement, RefObject } from 'react';

import { Button } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import { useMealFocusReturn } from '#calendar/_components/_hooks/useMealFocusReturn/useMealFocusReturn';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { DuplicateMealPicker } from '#calendar/_components/DuplicateMealPicker/DuplicateMealPicker';
import { MoveMealPicker } from '#calendar/_components/MoveMealPicker/MoveMealPicker';
import type { MealPickerProps } from '#calendar/_components/types';
import { ActionBar, BusyButton } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onEdit: () => void;
	// True when the view comes back from edit mode, so focus lands where the user left it.
	focusEdit: boolean;
};

// A footer button that opens its picker above it and stays highlighted while the picker is open.
const pickerButton =
	(
		buttonRef: RefObject<HTMLButtonElement | null>,
		text: string,
	): MealPickerProps['renderTrigger'] =>
	({ opened, onClick, busy }) => (
		<BusyButton
			ref={buttonRef}
			variant={opened ? 'light' : 'subtle'}
			busy={busy}
			onClick={onClick}
		>
			{text}
		</BusyButton>
	);

/**
 * The read view's footer, holding the meal's actions. Every action sits
 * inside the one write-access check, so read-only members see no footer, and
 * an action added later can't reach them by mistake. Edit meal is outlined
 * rather than orange, since pressing it commits nothing.
 */
export function MealReadFooter({
	meal,
	plannerId,
	onEdit,
	focusEdit,
}: Props): ReactElement {
	const canWrite = useCanWrite();
	const move = useMealFocusReturn(meal.id);
	const duplicate = useMealFocusReturn(meal.id);

	return (
		<ActionBar
			bg="chalk.0"
			left={
				canWrite && (
					<>
						<MoveMealPicker
							meal={meal}
							plannerId={plannerId}
							returnFocus={move.returnFocus}
							position="top-start"
							renderTrigger={pickerButton(move.buttonRef, 'Move to…')}
						/>
						<DuplicateMealPicker
							meal={meal}
							plannerId={plannerId}
							returnFocus={duplicate.returnFocus}
							position="top-start"
							renderTrigger={pickerButton(duplicate.buttonRef, 'Duplicate…')}
						/>
					</>
				)
			}
			right={
				canWrite && (
					<Button
						variant="default"
						leftSection={<IconPencil size={16} />}
						onClick={onEdit}
						autoFocus={focusEdit}
					>
						Edit meal
					</Button>
				)
			}
		/>
	);
}
