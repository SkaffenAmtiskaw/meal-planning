'use client';

import type { ReactElement } from 'react';

import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';

import type { MealNeighbours } from '#calendar/_components/_utils/types';
import type { ReorderDirection } from '@/_actions/calendar/types';
import { AdaptiveMenuItem } from '@/_components';

interface ReorderMealMenuItemsProps {
	neighbours: MealNeighbours;
	onReorder: (direction: ReorderDirection) => void;
}

/**
 * Move up and Move down for a meal card's ⋯ menu, each only where there's a
 * meal to pass, and each naming that meal, so the user sees where the meal
 * will land before choosing.
 */
export function ReorderMealMenuItems({
	neighbours,
	onReorder,
}: ReorderMealMenuItemsProps): ReactElement {
	return (
		<>
			{neighbours.before && (
				<AdaptiveMenuItem
					icon={<IconArrowUp size={16} />}
					description={`Before ${neighbours.before.name}`}
					onClick={() => onReorder('up')}
				>
					Move up
				</AdaptiveMenuItem>
			)}
			{neighbours.after && (
				<AdaptiveMenuItem
					icon={<IconArrowDown size={16} />}
					description={`After ${neighbours.after.name}`}
					onClick={() => onReorder('down')}
				>
					Move down
				</AdaptiveMenuItem>
			)}
		</>
	);
}
