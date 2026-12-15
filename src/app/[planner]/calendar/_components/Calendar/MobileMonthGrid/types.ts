import type { TagColor } from '@/_theme/types';

export interface MobileMonthGridMeal {
	id: string;
	date: string; // ISO date YYYY-MM-DD
	color: TagColor;
}
