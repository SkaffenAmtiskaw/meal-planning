import type { MantineTransition } from '@mantine/core';

/**
 * How every modal opens and closes. A plain fade leaves no transform on the
 * open box, so a bar drawn inside it stays at the bottom of the screen.
 */
export const modalTransition = {
	transition: 'fade' as MantineTransition,
	duration: 200,
};
