import { z } from 'zod';

import { zMealInput } from './zMealInput';

export const zAddMealInput = zMealInput.extend({ plannerId: z.string() });
