import { z } from 'zod';

import { zMealInterface } from '@/_models/calendar';

// A meal as it was stored before it was deleted, with its day and its place among that day's meals, so an Undo can put it back.
export const zDeletedMeal = z.object({
	date: z.iso.date(),
	index: z.number().int().nonnegative(),
	meal: zMealInterface,
});
