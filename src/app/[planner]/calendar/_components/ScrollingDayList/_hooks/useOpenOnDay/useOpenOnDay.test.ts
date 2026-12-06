import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useOpenOnDay } from './useOpenOnDay';

describe('useOpenOnDay', () => {
	it('scrolls the day to the top, with no animation', () => {
		const scrollTo = vi.fn();

		renderHook(() => useOpenOnDay(scrollTo, DateTime.local(2027, 4, 5)));

		expect(scrollTo).toHaveBeenCalledExactlyOnceWith('2027-04-05', 'instant');
	});

	it('scrolls only once as the day changes', () => {
		const scrollTo = vi.fn();
		const { rerender } = renderHook((day) => useOpenOnDay(scrollTo, day), {
			initialProps: DateTime.local(2027, 4, 5),
		});

		rerender(DateTime.local(2027, 4, 6));

		expect(scrollTo).toHaveBeenCalledOnce();
	});
});
