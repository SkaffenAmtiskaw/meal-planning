import { z } from 'zod';

import { zId } from '@/_utils/zId';

// A dish links a saved recipe or bookmark by its id, or a reference by its text. A dish with neither has no source.
export const zDishSource = z.discriminatedUnion('kind', [
	z.object({ kind: z.literal('saved'), savedId: zId }),
	z.object({ kind: z.literal('reference'), text: z.string().min(1) }),
]);
