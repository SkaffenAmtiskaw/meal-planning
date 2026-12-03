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
	focusMealCard: vi.fn(() => found),
	focusEditButton: vi.fn(() => found),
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

	it("asks the view it's given for the card, Edit button or day", () => {
		const view = makeView(true);
		renderHook(() => useRegisterCalendarFocus(view), { wrapper });

		expect(registered().focusMealCard('dinner')).toBe(true);
		expect(registered().focusEditButton('lunch')).toBe(true);
		expect(registered().focusDay('2026-09-24')).toBe(true);
		expect(view.focusMealCard).toHaveBeenCalledWith('dinner');
		expect(view.focusEditButton).toHaveBeenCalledWith('lunch');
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
		expect(registered().focusMealCard('dinner')).toBe(true);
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
