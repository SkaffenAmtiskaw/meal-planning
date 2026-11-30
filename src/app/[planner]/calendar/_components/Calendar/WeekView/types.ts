import type { ReactNode } from 'react';

import type { MealKeyboardProps } from '../_hooks/types';

export interface WeekViewMeal {
	id: string;
	date: string; // ISO date YYYY-MM-DD
	name: string;
	description?: string;
}

export interface WeekViewProps {
	meals?: WeekViewMeal[];
	renderMeal?: (meal: WeekViewMeal, props: MealKeyboardProps) => ReactNode;
	onMealClick?: (meal: WeekViewMeal) => void;
}
