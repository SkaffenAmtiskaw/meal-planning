import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { DateTime } from 'luxon';

import { ScrollToDayContext } from './ScrollToDayContext';
import { ScrollToDayProvider } from './ScrollToDayProvider';
import type { ScrollToDayValue } from './types';

const day = DateTime.local(2027, 6, 3);

const makeList = () => ({ scrollToDay: vi.fn((_day: DateTime) => {}) });

const renderProvider = (): ScrollToDayValue => {
	const { result } = renderHook(() => useContext(ScrollToDayContext), {
		wrapper: ScrollToDayProvider,
	});
	if (!result.current) throw new Error('The provider gave no value.');
	return result.current;
};

describe('ScrollToDayProvider', () => {
	it('hands the day to the list on screen', () => {
		const value = renderProvider();
		const list = makeList();
		value.register(list);

		value.scrollToDay(day);

		expect(list.scrollToDay).toHaveBeenCalledExactlyOnceWith(day);
	});

	it('does nothing while no list is on screen', () => {
		const value = renderProvider();
		const list = makeList();
		value.register(list)();

		value.scrollToDay(day);

		expect(list.scrollToDay).not.toHaveBeenCalled();
	});

	it('keeps a list that replaced the one whose registration is removed', () => {
		const value = renderProvider();
		const removeOld = value.register(makeList());
		const list = makeList();
		value.register(list);

		removeOld();
		value.scrollToDay(day);

		expect(list.scrollToDay).toHaveBeenCalledWith(day);
	});
});
