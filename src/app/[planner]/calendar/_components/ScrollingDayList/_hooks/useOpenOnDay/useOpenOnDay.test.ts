import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { useOpenOnDay } from './useOpenOnDay';

describe('useOpenOnDay', () => {
	it('scrolls the day to the top, with no animation', () => {
		const scrollToDay = vi.fn();
		const day = DateTime.local(2027, 4, 5);

		renderHook(() => useOpenOnDay(scrollToDay, day));

		expect(scrollToDay).toHaveBeenCalledExactlyOnceWith(day, 'instant');
	});

	it('scrolls only once as the day changes', () => {
		const scrollToDay = vi.fn();
		const { rerender } = renderHook((day) => useOpenOnDay(scrollToDay, day), {
			initialProps: DateTime.local(2027, 4, 5),
		});

		rerender(DateTime.local(2027, 4, 6));

		expect(scrollToDay).toHaveBeenCalledOnce();
	});
});
