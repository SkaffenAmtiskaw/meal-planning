import { describe, expect, it } from 'vitest';

import { isCookbookReference } from './isCookbookReference';
import type { ShownDishSource } from './types';

const link = { href: '/somewhere', external: true };

describe('isCookbookReference', () => {
	it.each<{ case: string; source: ShownDishSource; is: boolean }>([
		{
			case: 'a reference with no link',
			source: { kind: 'reference', text: 'p. 12' },
			is: true,
		},
		{
			case: 'a reference with a link',
			source: { kind: 'reference', text: 'a.com', link },
			is: false,
		},
		{
			case: 'a saved item',
			source: { kind: 'saved', text: 'Saved recipe', link },
			is: false,
		},
		{ case: 'no source', source: { kind: 'none' }, is: false },
	])('is $is for $case', ({ source, is }) => {
		expect(isCookbookReference(source)).toBe(is);
	});
});
