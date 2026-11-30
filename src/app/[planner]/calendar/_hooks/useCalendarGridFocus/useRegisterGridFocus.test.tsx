import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { CalendarGridFocusContext } from './CalendarGridFocusContext';
import { useRegisterGridFocus } from './useRegisterGridFocus';
import type { GridFocus } from './types';

const unregister = vi.fn();
const value = {
	focusMeal: vi.fn(),
	register: vi.fn((_grid: GridFocus) => unregister),
};

const wrapper = ({ children }: { children: ReactNode }) => (
	<CalendarGridFocusContext.Provider value={value}>
		{children}
	</CalendarGridFocusContext.Provider>
);

const makeGrid = (found: boolean): GridFocus => ({
	focusMeal: vi.fn(() => found),
	focusDay: vi.fn(() => found),
});

const registered = (): GridFocus => {
	const grid = value.register.mock.lastCall?.[0] as GridFocus | undefined;
	if (!grid) throw new Error('No grid was registered.');
	return grid;
};

describe('useRegisterGridFocus', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("asks the grid it's given for the meal or day", () => {
		const grid = makeGrid(true);
		renderHook(() => useRegisterGridFocus(grid), { wrapper });

		expect(registered().focusMeal('dinner')).toBe(true);
		expect(registered().focusDay('2026-09-24')).toBe(true);
		expect(grid.focusMeal).toHaveBeenCalledWith('dinner');
		expect(grid.focusDay).toHaveBeenCalledWith('2026-09-24');
	});

	it('asks the latest grid without registering again', () => {
		const { rerender } = renderHook(({ grid }) => useRegisterGridFocus(grid), {
			wrapper,
			initialProps: { grid: makeGrid(false) },
		});
		const latest = makeGrid(true);

		rerender({ grid: latest });

		expect(value.register).toHaveBeenCalledTimes(1);
		expect(registered().focusMeal('dinner')).toBe(true);
	});

	it('removes the grid once it leaves the screen', () => {
		const { unmount } = renderHook(() => useRegisterGridFocus(makeGrid(true)), {
			wrapper,
		});

		unmount();

		expect(unregister).toHaveBeenCalled();
	});

	it('does nothing outside a CalendarGridFocusProvider', () => {
		expect(() =>
			renderHook(() => useRegisterGridFocus(makeGrid(true))),
		).not.toThrow();
	});
});
