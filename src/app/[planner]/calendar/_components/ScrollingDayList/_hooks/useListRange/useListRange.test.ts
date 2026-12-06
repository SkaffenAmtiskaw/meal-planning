import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { getListWindowDates } from './getListWindowDates';
import { useListRange } from './useListRange';

vi.mock('./getListWindowDates', () => ({
	getListWindowDates: vi.fn(),
}));

const opening = DateTime.local(2027, 4, 5);
const days = [4, 5, 6].map((day) => DateTime.local(2027, 4, day));

describe('useListRange', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(getListWindowDates).mockReturnValue(days);
	});

	it('draws the window of days around the opening day', () => {
		const { result } = renderHook(() => useListRange(opening));

		expect(getListWindowDates).toHaveBeenCalledWith(opening);
		expect(result.current.days).toBe(days);
	});

	it('keeps the window around the opening day as the day it is given changes', () => {
		const { rerender } = renderHook((day) => useListRange(day), {
			initialProps: opening,
		});

		rerender(DateTime.local(2027, 4, 6));

		expect(getListWindowDates).toHaveBeenLastCalledWith(opening);
	});
});
