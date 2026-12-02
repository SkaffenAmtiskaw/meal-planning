import { z } from 'zod';

import { zMealInterface } from './zMealInterface';

export const zDayInterface = z.object({
	date: z.iso.date(),
	meals: z.array(zMealInterface),
});

export type DayInterface = z.infer<typeof zDayInterface>;
