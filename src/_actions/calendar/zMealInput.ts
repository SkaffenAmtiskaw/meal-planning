import { z } from 'zod';

import { zOptionalNonEmptyString } from '@/_utils/zOptionalNonEmptyString';

import { zDishInput } from './zDishInput';

// A meal as a form sends it, before the planner it goes in is added.
export const zMealInput = z.object({
	date: z.iso.date(),
	mealName: z.string().min(1, { error: 'Meal name is required' }),
	description: zOptionalNonEmptyString,
	dishes: z.array(zDishInput),
});
