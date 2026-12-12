import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { DateTime } from 'luxon';

import { ScrollToDayContext } from './ScrollToDayContext';
import { ScrollToDayProvider } from './ScrollToDayProvider';
import type { ScrollToDayList, ScrollToDayValue } from './types';

const day = DateTime.local(2027, 6, 3);

// A list that finds the day near its top when `near` is true.
const makeList = (near: boolean) => ({
	isNear: vi.fn((_day: DateTime) => near),
	scrollTo: vi.fn<ScrollToDayList['scrollTo']>(),
	restartAround: vi.fn<ScrollToDayList['restartAround']>(),
});

const renderProvider = () => {
	let value: ScrollToDayValue | null = null;
	function Reader() {
		value = useContext(ScrollToDayContext);
		return null;
	}
	render(
		<ScrollToDayProvider>
			<Reader />
		</ScrollToDayProvider>,
	);
	if (!value) throw new Error('The provider gave no value.');
	return value as ScrollToDayValue;
};

describe('ScrollToDayProvider', () => {
	it('smooth-scrolls to a day near the top of the list', () => {
		const value = renderProvider();
		const list = makeList(true);
		value.register(list);

		value.scrollToDay(day);

		expect(list.isNear).toHaveBeenCalledWith(day);
		expect(list.scrollTo).toHaveBeenCalledExactlyOnceWith(day, 'smooth');
		expect(list.restartAround).not.toHaveBeenCalled();
	});

	it('restarts the list around a day not near its top, then scrolls to it at once', () => {
		const value = renderProvider();
		const list = makeList(false);
		value.register(list);

		value.scrollToDay(day);

		expect(list.scrollTo).not.toHaveBeenCalled();
		expect(list.restartAround).toHaveBeenCalledExactlyOnceWith(
			day,
			expect.any(Function),
		);
		list.restartAround.mock.calls[0]?.[1]();
		expect(list.scrollTo).toHaveBeenCalledExactlyOnceWith(day, 'instant');
	});

	it('does nothing while no list is on screen', () => {
		const value = renderProvider();
		const list = makeList(true);
		value.register(list)();

		value.scrollToDay(day);

		expect(list.isNear).not.toHaveBeenCalled();
		expect(list.scrollTo).not.toHaveBeenCalled();
	});

	it('keeps a list that replaced the one whose registration is removed', () => {
		const value = renderProvider();
		const removeOld = value.register(makeList(true));
		const list = makeList(true);
		value.register(list);

		removeOld();
		value.scrollToDay(day);

		expect(list.scrollTo).toHaveBeenCalledWith(day, 'smooth');
	});
});
