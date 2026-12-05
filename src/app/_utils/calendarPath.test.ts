import { describe, expect, it } from 'vitest';

import { calendarPath } from './calendarPath';

describe('calendarPath', () => {
	it("returns the planner's Calendar page path", () => {
		expect(calendarPath('507f1f77bcf86cd799439011')).toBe(
			'/507f1f77bcf86cd799439011/calendar',
		);
	});
});
