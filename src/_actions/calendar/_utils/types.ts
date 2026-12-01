import type { DayInterface, MealInterface } from '@/_models/calendar';

// A meal as it was read, with the day it's on and its place among that day's meals.
export type FoundMeal = {
	day: DayInterface;
	index: number;
	meal: MealInterface;
};
