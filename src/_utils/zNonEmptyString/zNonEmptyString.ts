import { z } from 'zod';

export const zNonEmptyString = z
	.string()
	.min(1, { error: 'Must be at least 1 character' });
