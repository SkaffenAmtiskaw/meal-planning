import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useMealDayMarks } from './useMealDayMarks';

vi.mock('./useMealDates', () => ({
	useMealDates: vi.fn(() => ['2024-06-12']),
}));

describe('useMealDayMarks', () => {
	it('marks the days with meals as having meals', () => {
		const { result } = renderHook(() => useMealDayMarks());

		expect(result.current).toEqual({
			markedDates: ['2024-06-12'],
			markedDateLabel: 'has meals',
		});
	});
});
