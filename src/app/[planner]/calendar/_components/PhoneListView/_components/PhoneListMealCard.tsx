'use client';

import type { ReactElement } from 'react';

import { Box } from '@mantine/core';

import { useReorderMeal } from '#calendar/_components/_hooks/useReorderMeal/useReorderMeal';
import type { MealNeighbours } from '#calendar/_components/_utils/types';
import type { CalendarMeal } from '#calendar/_components/Calendar';
import { MealCard } from '#calendar/_components/MealCard/MealCard';
import { PhoneMealCardActions } from '#calendar/_components/PhoneMealCardActions/PhoneMealCardActions';
import { ReorderMealMenuItems } from '#calendar/_components/ReorderMealMenuItems/ReorderMealMenuItems';

interface PhoneListMealCardProps {
	meal: CalendarMeal;
	plannerId: string;
	neighbours: MealNeighbours;
}

/**
 * A meal on the phone list: the card with its pill buttons, and Move up and
 * Move down in its ⋯ menu. While a move saves, the card dims and its buttons
 * ignore taps, so a slow save doesn't look like a missed tap.
 */
export function PhoneListMealCard({
	meal,
	plannerId,
	neighbours,
}: PhoneListMealCardProps): ReactElement {
	const { reorder, reordering } = useReorderMeal({
		plannerId,
		meal,
		neighbours,
	});

	return (
		<Box opacity={reordering ? 0.5 : 1} aria-busy={reordering || undefined}>
			<MealCard
				meal={meal}
				plannerId={plannerId}
				footerActions={
					<PhoneMealCardActions
						meal={meal}
						plannerId={plannerId}
						disabled={reordering}
						menuItems={
							<ReorderMealMenuItems
								neighbours={neighbours}
								onReorder={reorder}
							/>
						}
					/>
				}
			/>
		</Box>
	);
}
