import { z } from 'zod';

import { zMealInput } from './zMealInput';

export const zUpdateMealInput = zMealInput.extend({
	plannerId: z.string(),
	mealId: z.string(),
});
