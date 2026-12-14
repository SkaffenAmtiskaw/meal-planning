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

const makeList = () => ({ scrollToDay: vi.fn((_day: DateTime) => {}) });

const registered = (): ScrollToDayList => {
	const list = value.register.mock.lastCall?.[0];
	if (!list) throw new Error('No list was registered.');
	return list;
};

describe('useRegisterScrollToDay', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("passes the day on to the list it's given", () => {
		const list = makeList();
		renderHook(() => useRegisterScrollToDay(list), { wrapper });

		registered().scrollToDay(day);

		expect(list.scrollToDay).toHaveBeenCalledWith(day);
	});

	it('asks the latest list without registering again', () => {
		const first = makeList();
		const latest = makeList();
		const { rerender } = renderHook(
			({ list }) => useRegisterScrollToDay(list),
			{ wrapper, initialProps: { list: first } },
		);

		rerender({ list: latest });
		registered().scrollToDay(day);

		expect(value.register).toHaveBeenCalledTimes(1);
		expect(latest.scrollToDay).toHaveBeenCalledWith(day);
		expect(first.scrollToDay).not.toHaveBeenCalled();
	});

	it('removes the list once it leaves the screen', () => {
		const { unmount } = renderHook(() => useRegisterScrollToDay(makeList()), {
			wrapper,
		});

		unmount();

		expect(unregister).toHaveBeenCalled();
	});

	it('does nothing outside a ScrollToDayProvider', () => {
		expect(() =>
			renderHook(() => useRegisterScrollToDay(makeList())),
		).not.toThrow();
	});
});
