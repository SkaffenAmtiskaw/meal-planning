import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { useRegisterCalendarFocus } from './useRegisterCalendarFocus';
import type { CalendarFocusView } from './types';

const unregister = vi.fn();
const value = {
	focusMeal: vi.fn(),
	focusDay: vi.fn(),
	isDayOnScreen: vi.fn(),
	focusSelectedDay: vi.fn(),
	register: vi.fn((_view: CalendarFocusView) => unregister),
};

const wrapper = ({ children }: { children: ReactNode }) => (
	<CalendarFocusContext.Provider value={value}>
		{children}
	</CalendarFocusContext.Provider>
);

const request = {
	target: 'moreButton' as const,
	mealId: 'dinner',
	date: '2026-09-25',
	fallbackDate: '2026-09-24',
};

const makeView = (): CalendarFocusView => ({
	focusMeal: vi.fn(),
	focusDay: vi.fn(),
	isDayOnScreen: vi.fn(() => true),
	focusSelectedDay: vi.fn(),
});

const registered = (): CalendarFocusView => {
	const view = value.register.mock.lastCall?.[0] as
		| CalendarFocusView
		| undefined;
	if (!view) throw new Error('No view was registered.');
	return view;
};

describe('useRegisterCalendarFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("hands a request to the view it's given", () => {
		const view = makeView();
		renderHook(() => useRegisterCalendarFocus(view), { wrapper });

		registered().focusMeal(request);
		registered().focusDay('2026-09-25');
		registered().focusSelectedDay();

		expect(view.focusMeal).toHaveBeenCalledWith(request);
		expect(view.focusDay).toHaveBeenCalledWith('2026-09-25');
		expect(view.focusSelectedDay).toHaveBeenCalledOnce();
		expect(registered().isDayOnScreen('2026-09-25')).toBe(true);
		expect(view.isDayOnScreen).toHaveBeenCalledWith('2026-09-25');
	});

	it('hands it to the latest view without registering again', () => {
		const first = makeView();
		const { rerender } = renderHook(
			({ view }) => useRegisterCalendarFocus(view),
			{ wrapper, initialProps: { view: first } },
		);
		const latest = makeView();

		rerender({ view: latest });
		registered().focusMeal(request);

		expect(value.register).toHaveBeenCalledTimes(1);
		expect(latest.focusMeal).toHaveBeenCalledWith(request);
		expect(first.focusMeal).not.toHaveBeenCalled();
	});

	it('removes the view once it leaves the screen', () => {
		const { unmount } = renderHook(() => useRegisterCalendarFocus(makeView()), {
			wrapper,
		});

		unmount();

		expect(unregister).toHaveBeenCalled();
	});

	it('does nothing outside a CalendarFocusProvider', () => {
		expect(() =>
			renderHook(() => useRegisterCalendarFocus(makeView())),
		).not.toThrow();
	});
});
