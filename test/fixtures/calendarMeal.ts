import type { CalendarMeal } from '@/app/[planner]/calendar/_components/Calendar';

export const makeCalendarMeal = (
	overrides: Partial<CalendarMeal> = {},
): CalendarMeal => ({
	id: 'meal-1',
	date: '2024-06-15',
	name: 'Dinner',
	color: 'honey',
	dishes: [],
	...overrides,
});
