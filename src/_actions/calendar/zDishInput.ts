import { z } from 'zod';

import { zId } from '@/_utils/zId';

import { zDishNoteInput } from './dishNoteInput';
import { zDishSource } from './zDishSource';

export const zDishInput = z.object({
	// The stored dish a form row was filled from. A new dish has none.
	_id: zId.optional(),
	name: z.string().min(1, { error: 'Dish name is required' }),
	source: zDishSource.optional(),
	note: zDishNoteInput.optional(),
});
