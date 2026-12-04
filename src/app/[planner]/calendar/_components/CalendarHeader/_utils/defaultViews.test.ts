import { describe, expect, it } from 'vitest';

import { DEFAULT_VIEWS } from './defaultViews';

describe('DEFAULT_VIEWS', () => {
	it('provides default views', () => {
		expect(DEFAULT_VIEWS).toEqual(['month', 'week', 'list']);
	});
});
