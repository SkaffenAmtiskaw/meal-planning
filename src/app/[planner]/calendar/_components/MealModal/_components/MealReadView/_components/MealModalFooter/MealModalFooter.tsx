'use client';

import type { ReactElement } from 'react';

import type { CalendarMeal } from '#calendar/_components/Calendar';
import { ActionBar } from '@/_components';
import { useCanWrite } from '@/app/[planner]/_components';

import { DuplicateMealButton } from './_components/DuplicateMealButton/DuplicateMealButton';
import { MoveMealButton } from './_components/MoveMealButton/MoveMealButton';

type Props = {
	meal: CalendarMeal;
	plannerId: string;
};

/**
 * The meal modal's footer, holding the meal's quick actions. Every action sits
 * inside the one write-access check, so read-only members see no footer, and
 * an action added later can't reach them by mistake.
 */
export function MealModalFooter({ meal, plannerId }: Props): ReactElement {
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
		/>
	);
}
