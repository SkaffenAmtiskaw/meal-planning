import { describe, expect, it } from 'vitest';

import { VIEW_LABELS } from './viewLabels';

describe('VIEW_LABELS', () => {
	it('maps view types to labels', () => {
		expect(VIEW_LABELS).toEqual({
			list: 'List',
			month: 'Month',
			week: 'Week',
		});
	});
});
