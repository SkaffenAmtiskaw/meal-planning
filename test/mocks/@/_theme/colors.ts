/**
 * Shared mock for @/_theme/colors.
 *
 * Usage in a test file:
 *   vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));
 *
 * Each tag color's values are rgb() strings, because jsdom reports a style's colors that way, so a
 * test can compare an element's style with them directly.
 */

import type { TagColor } from '@/_theme/types';

export const TAG_COLORS: Record<
	TagColor,
	{ bg: string; text: string; border: string }
> = {
	tangerine: {
		bg: 'rgb(1, 0, 0)',
		text: 'rgb(2, 0, 0)',
		border: 'rgb(3, 0, 0)',
	},
	rosewood: {
		bg: 'rgb(1, 1, 0)',
		text: 'rgb(2, 1, 0)',
		border: 'rgb(3, 1, 0)',
	},
	honey: { bg: 'rgb(1, 2, 0)', text: 'rgb(2, 2, 0)', border: 'rgb(3, 2, 0)' },
	fern: { bg: 'rgb(1, 3, 0)', text: 'rgb(2, 3, 0)', border: 'rgb(3, 3, 0)' },
	seafoam: { bg: 'rgb(1, 4, 0)', text: 'rgb(2, 4, 0)', border: 'rgb(3, 4, 0)' },
	steel: { bg: 'rgb(1, 5, 0)', text: 'rgb(2, 5, 0)', border: 'rgb(3, 5, 0)' },
	lavender: {
		bg: 'rgb(1, 6, 0)',
		text: 'rgb(2, 6, 0)',
		border: 'rgb(3, 6, 0)',
	},
	mauve: { bg: 'rgb(1, 7, 0)', text: 'rgb(2, 7, 0)', border: 'rgb(3, 7, 0)' },
	sageMist: {
		bg: 'rgb(1, 8, 0)',
		text: 'rgb(2, 8, 0)',
		border: 'rgb(3, 8, 0)',
	},
	slate: { bg: 'rgb(1, 9, 0)', text: 'rgb(2, 9, 0)', border: 'rgb(3, 9, 0)' },
};

export const TAG_COLOR_NAMES = Object.keys(TAG_COLORS) as TagColor[];
