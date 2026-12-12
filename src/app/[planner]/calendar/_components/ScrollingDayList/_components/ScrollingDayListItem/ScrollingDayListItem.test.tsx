import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { ScrollingDayListItem } from './ScrollingDayListItem';

describe('ScrollingDayListItem', () => {
	it('skips drawing again when it gets a new value for the same date with the same renderDay and itemRef', () => {
		const renderDay = vi.fn(() => null);
		const itemRef = vi.fn();
		const { rerender } = render(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={itemRef}
				renderDay={renderDay}
			/>,
		);

		rerender(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={itemRef}
				renderDay={renderDay}
			/>,
		);

		expect(renderDay).toHaveBeenCalledTimes(1);
	});

	it('draws again with a new renderDay', () => {
		const itemRef = vi.fn();
		const { rerender } = render(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={itemRef}
				renderDay={vi.fn(() => null)}
			/>,
		);

		const freshRenderDay = vi.fn((_date: DateTime) => null);
		rerender(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={itemRef}
				renderDay={freshRenderDay}
			/>,
		);

		expect(freshRenderDay).toHaveBeenCalledTimes(1);
	});

	it('draws again when its date changes', () => {
		const renderDay = vi.fn((_date: DateTime) => null);
		const itemRef = vi.fn();
		const { rerender } = render(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={itemRef}
				renderDay={renderDay}
			/>,
		);

		rerender(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 16)}
				itemRef={itemRef}
				renderDay={renderDay}
			/>,
		);

		expect(renderDay.mock.lastCall?.[0].toISODate()).toBe('2024-10-16');
	});
});
