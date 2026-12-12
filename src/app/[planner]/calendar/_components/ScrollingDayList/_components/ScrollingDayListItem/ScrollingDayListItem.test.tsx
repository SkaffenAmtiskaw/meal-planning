import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { ScrollingDayListItem } from './ScrollingDayListItem';

describe('ScrollingDayListItem', () => {
	it('draws the day again only when its date changes, whatever new renderDay and itemRef it gets', () => {
		const renderDay = vi.fn(() => null);
		const { rerender } = render(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={vi.fn()}
				renderDay={renderDay}
			/>,
		);
		expect(renderDay).toHaveBeenCalledTimes(1);

		const freshRenderDay = vi.fn((_date: DateTime) => null);
		rerender(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 15)}
				itemRef={vi.fn()}
				renderDay={freshRenderDay}
			/>,
		);
		expect(freshRenderDay).not.toHaveBeenCalled();

		rerender(
			<ScrollingDayListItem
				day={DateTime.local(2024, 10, 16)}
				itemRef={vi.fn()}
				renderDay={freshRenderDay}
			/>,
		);
		expect(freshRenderDay.mock.lastCall?.[0].toISODate()).toBe('2024-10-16');
	});
});
