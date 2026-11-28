import { describe, expect, it } from 'vitest';

import { opensInNewTab } from './opensInNewTab';
import type { ShownDishSource } from './types';

const link = (external: boolean) => ({ href: '/somewhere', external });

describe('opensInNewTab', () => {
	it.each<{ case: string; source: ShownDishSource; opens: boolean }>([
		{
			case: 'a saved item linking out of the app',
			source: { kind: 'saved', text: 'Saved recipe', link: link(true) },
			opens: true,
		},
		{
			case: 'a reference linking out of the app',
			source: { kind: 'reference', text: 'a.com', link: link(true) },
			opens: true,
		},
		{
			case: 'a link inside the app',
			source: { kind: 'saved', text: 'Saved recipe', link: link(false) },
			opens: false,
		},
		{
			case: 'a reference with no link',
			source: { kind: 'reference', text: 'p. 12' },
			opens: false,
		},
		{ case: 'no source', source: { kind: 'none' }, opens: false },
	])('is $opens for $case', ({ source, opens }) => {
		expect(opensInNewTab(source)).toBe(opens);
	});
});
