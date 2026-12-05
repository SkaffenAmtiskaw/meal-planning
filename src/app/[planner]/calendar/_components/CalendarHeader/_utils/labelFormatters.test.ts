import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { formatWeekRange } from './formatWeekRange';
import { LABEL_FORMATTERS } from './labelFormatters';

vi.mock('./formatWeekRange', () => ({
	formatWeekRange: vi.fn(),
}));

describe('LABEL_FORMATTERS', () => {
	it('formats month label', () => {
		const date = DateTime.local(2024, 6, 15);

		expect(LABEL_FORMATTERS.month(date)).toBe('June 2024');
	});

	it('formats list label like month', () => {
		const date = DateTime.local(2024, 6, 15);

		expect(LABEL_FORMATTERS.list(date)).toBe('June 2024');
	});

	it('formats week label using formatWeekRange', () => {
		const date = DateTime.local(2024, 6, 15);
		const label = 'Jun 10 – Jun 16, 2024';

		vi.mocked(formatWeekRange).mockReturnValue(label);

		expect(LABEL_FORMATTERS.week(date)).toBe(label);
		expect(formatWeekRange).toHaveBeenCalledWith(date);
	});
});
