import { z } from 'zod';

// Which way a meal moves among its day's meals: up to before its neighbour, or down to after it.
export const zReorderDirection = z.enum(['up', 'down']);
