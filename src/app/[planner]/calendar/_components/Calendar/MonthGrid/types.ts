import type { ItemKeyboardProps } from '../_hooks/types';

export interface MonthGridMeal {
	id: string;
	date: string; // ISO date YYYY-MM-DD
	name: string;
}

export type MonthGridMealRenderProps = ItemKeyboardProps;

export interface MonthGridProps {
	meals?: MonthGridMeal[];
	renderMeal: (
		meal: MonthGridMeal,
		props: MonthGridMealRenderProps,
	) => React.ReactNode;
	onMealClick?: (meal: MonthGridMeal) => void;
}
