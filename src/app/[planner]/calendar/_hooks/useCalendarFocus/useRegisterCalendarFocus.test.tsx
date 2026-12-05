import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarFocusContext } from './CalendarFocusContext';
import { useRegisterCalendarFocus } from './useRegisterCalendarFocus';
import type { CalendarFocusView } from './types';

const unregister = vi.fn();
const value = {
	focusMeal: vi.fn(),
	register: vi.fn((_view: CalendarFocusView) => unregister),
};

const wrapper = ({ children }: { children: ReactNode }) => (
	<CalendarFocusContext.Provider value={value}>
		{children}
	</CalendarFocusContext.Provider>
);

const makeView = (found: boolean): CalendarFocusView => ({
	focusMealTarget: vi.fn(() => found),
	focusDay: vi.fn(() => found),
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

	it("asks the view it's given for a meal's target or a day", () => {
		const view = makeView(true);
		renderHook(() => useRegisterCalendarFocus(view), { wrapper });

		expect(registered().focusMealTarget('moreButton', 'dinner')).toBe(true);
		expect(registered().focusDay('2026-09-24')).toBe(true);
		expect(view.focusMealTarget).toHaveBeenCalledWith('moreButton', 'dinner');
		expect(view.focusDay).toHaveBeenCalledWith('2026-09-24');
	});

	it('asks the latest view without registering again', () => {
		const { rerender } = renderHook(
			({ view }) => useRegisterCalendarFocus(view),
			{ wrapper, initialProps: { view: makeView(false) } },
		);
		const latest = makeView(true);

		rerender({ view: latest });

		expect(value.register).toHaveBeenCalledTimes(1);
		expect(registered().focusMealTarget('card', 'dinner')).toBe(true);
	});

	it('removes the view once it leaves the screen', () => {
		const { unmount } = renderHook(
			() => useRegisterCalendarFocus(makeView(true)),
			{ wrapper },
		);

		unmount();

		expect(unregister).toHaveBeenCalled();
	});

	it('does nothing outside a CalendarFocusProvider', () => {
		expect(() =>
			renderHook(() => useRegisterCalendarFocus(makeView(true))),
		).not.toThrow();
	});
});
