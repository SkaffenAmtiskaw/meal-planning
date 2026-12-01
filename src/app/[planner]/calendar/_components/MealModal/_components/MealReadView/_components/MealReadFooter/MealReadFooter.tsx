'use client';

import type { ReactElement } from 'react';

import { Button } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { ActionBar } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

import { DuplicateMealButton } from './_components/DuplicateMealButton/DuplicateMealButton';
import { MoveMealButton } from './_components/MoveMealButton/MoveMealButton';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
	onEdit: () => void;
	// True when the view comes back from edit mode, so focus lands where the user left it.
	focusEdit: boolean;
};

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

	return (
		<ActionBar
			bg="chalk.0"
			left={
				canWrite && (
					<>
						<MoveMealButton meal={meal} plannerId={plannerId} />
						<DuplicateMealButton meal={meal} plannerId={plannerId} />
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
