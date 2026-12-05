'use client';

import type { ReactElement } from 'react';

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

// Choosing Move up or Move down closes the menu and doesn't save the move yet.
const reorderNotSaved = () => {};

// A meal on the phone list: the card with its pill buttons, and Move up and Move down in its ⋯ menu.
export function PhoneListMealCard({
	meal,
	plannerId,
	neighbours,
}: PhoneListMealCardProps): ReactElement {
	return (
		<MealCard
			meal={meal}
			plannerId={plannerId}
			footerActions={
				<PhoneMealCardActions
					meal={meal}
					plannerId={plannerId}
					menuItems={
						<ReorderMealMenuItems
							neighbours={neighbours}
							onReorder={reorderNotSaved}
						/>
					}
				/>
			}
		/>
	);
}
