import { z } from 'zod';

// Date and Meal name, which the save button waits for.
export const zRequiredMealFields = z.object({
	date: z.string().min(1),
	mealName: z.string().trim().min(1),
});
