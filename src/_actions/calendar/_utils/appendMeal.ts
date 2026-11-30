import 'server-only';

import type { MealInterface } from '@/_models/calendar';
import { planners } from '@/_models/database/planners';

import { ensureDay } from './ensureDay';

export const appendMeal = async (
	plannerId: string,
	date: string,
	meal: MealInterface,
): Promise<boolean> => {
	if (!(await ensureDay(plannerId, date))) return false;
	await planners.updateOne(
		{ _id: plannerId, 'calendar.date': date },
		{ $push: { 'calendar.$.meals': meal } },
	);
	return true;
};
