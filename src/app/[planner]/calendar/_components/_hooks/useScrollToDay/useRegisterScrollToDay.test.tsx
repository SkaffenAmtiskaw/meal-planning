import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { DateTime } from 'luxon';

import { ScrollToDayContext } from './ScrollToDayContext';
import { useRegisterScrollToDay } from './useRegisterScrollToDay';
import type { ScrollToDayList } from './types';

const unregister = vi.fn();
const value = {
	scrollToDay: vi.fn(),
	register: vi.fn((_list: ScrollToDayList) => unregister),
};

const wrapper = ({ children }: { children: ReactNode }) => (
	<ScrollToDayContext.Provider value={value}>
		{children}
	</ScrollToDayContext.Provider>
);

const day = DateTime.local(2027, 6, 3);
const onArrive = () => {};

const makeList = (reachable: boolean) => ({
	canScrollTo: vi.fn(() => reachable),
	scrollTo: vi.fn<ScrollToDayList['scrollTo']>(),
	restartAround: vi.fn<ScrollToDayList['restartAround']>(),
});

const registered = (): ScrollToDayList => {
	const list = value.register.mock.lastCall?.[0];
	if (!list) throw new Error('No list was registered.');
	return list;
};

describe('useRegisterScrollToDay', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("passes each call on to the list it's given", () => {
		const list = makeList(true);
		renderHook(() => useRegisterScrollToDay(list), { wrapper });

		expect(registered().canScrollTo(day)).toBe(true);
		registered().scrollTo(day, 'smooth');
		registered().restartAround(day, onArrive);

		expect(list.canScrollTo).toHaveBeenCalledWith(day);
		expect(list.scrollTo).toHaveBeenCalledWith(day, 'smooth');
		expect(list.restartAround).toHaveBeenCalledWith(day, onArrive);
	});

	it('asks the latest list without registering again', () => {
		const { rerender } = renderHook(
			({ list }) => useRegisterScrollToDay(list),
			{ wrapper, initialProps: { list: makeList(false) } },
		);

		rerender({ list: makeList(true) });

		expect(value.register).toHaveBeenCalledTimes(1);
		expect(registered().canScrollTo(day)).toBe(true);
	});

	it('removes the list once it leaves the screen', () => {
		const { unmount } = renderHook(
			() => useRegisterScrollToDay(makeList(true)),
			{ wrapper },
		);

		unmount();

		expect(unregister).toHaveBeenCalled();
	});

	it('does nothing outside a ScrollToDayProvider', () => {
		expect(() =>
			renderHook(() => useRegisterScrollToDay(makeList(true))),
		).not.toThrow();
	});
});
