import type { ReactNode } from 'react';

import type { ItemKeyboardProps } from '../_hooks/types';

export interface WeekViewMeal {
	id: string;
	date: string; // ISO date YYYY-MM-DD
	name: string;
	description?: string;
}

export interface WeekViewProps {
	meals?: WeekViewMeal[];
	renderMeal: (meal: WeekViewMeal, props: ItemKeyboardProps) => ReactNode;
}
